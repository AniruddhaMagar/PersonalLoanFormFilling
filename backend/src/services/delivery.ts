/**
 * Persistent lead delivery with retry and exponential backoff.
 *
 * Every stored lead creates a persistent lead_delivery_job row (pending).
 * The delivery worker processes due jobs (pending/failed whose
 * next_attempt_at <= now) and appends one row to Google Sheets per unique
 * lead. Failures are retried with exponential backoff; failed jobs are
 * preserved and can be retried safely. Pending jobs are recovered after a
 * backend restart.
 *
 * Database first, Google Sheets second: a lead is never lost because Sheets
 * is unavailable.
 */

import { Database } from "./database.js";
import { SheetsAdapter } from "./sheets.js";

// Maximum delivery attempts before a job is left in 'failed' state.
const MAX_ATTEMPTS = 10;

// Exponential backoff delays in seconds per attempt number (1-indexed).
const BACKOFF_SECONDS = [60, 300, 900, 3600, 7200, 14400, 28800, 57600, 86400, 86400];

function backoffSeconds(attempt: number): number {
  const index = Math.min(attempt - 1, BACKOFF_SECONDS.length - 1);
  return BACKOFF_SECONDS[index];
}

function isoInSeconds(seconds: number): string {
  return new Date(Date.now() + seconds * 1000).toISOString();
}

const IST_OFFSET_MS = 330 * 60 * 1000;

/**
 * Format a UTC ISO timestamp in Indian Standard Time (Asia/Kolkata, UTC+05:30)
 * for human-readable display in the client's Google Sheet.
 */
export function formatIstTimestamp(isoTimestamp: string): string {
  const ms = Date.parse(isoTimestamp);
  if (Number.isNaN(ms)) return isoTimestamp;

  const ist = new Date(ms + IST_OFFSET_MS);
  const pad = (n: number) => String(n).padStart(2, "0");
  const year = ist.getUTCFullYear();
  const month = pad(ist.getUTCMonth() + 1);
  const day = pad(ist.getUTCDate());
  const hours24 = ist.getUTCHours();
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = pad(hours24 % 12 || 12);
  const minutes = pad(ist.getUTCMinutes());
  const seconds = pad(ist.getUTCSeconds());

  return `${year}-${month}-${day} ${hours12}:${minutes}:${seconds} ${period} IST`;
}

export class DeliveryService {
  private readonly db: Database;
  private readonly sheets: SheetsAdapter;
  private running = false;
  private timer: NodeJS.Timeout | null = null;
  // Per-enquiry-ID serialization lock. Serializes all spreadsheet writes for
  // the same leadId so concurrent workers (or overlapping worker ticks) can
  // never append a duplicate row for the same enquiry.
  private readonly lockByKey = new Map<string, Promise<void>>();

  constructor(db: Database, sheets: SheetsAdapter) {
    this.db = db;
    this.sheets = sheets;
  }

  /** Process all due delivery jobs once. Returns the number processed. */
  async processDueJobs(): Promise<number> {
    // Recover any jobs left in 'processing' from an unexpected crash/restart.
    await this.db.recoverStuckProcessingJobs();
    const jobs = await this.db.getDuePendingJobs(50);
    let processed = 0;
    for (const job of jobs) {
      await this.processJob(job);
      processed += 1;
    }
    return processed;
  }

  /** Safely retry all failed jobs (resets them to pending with immediate next attempt). */
  async retryFailedJobs(): Promise<number> {
    return this.db.resetFailedJobs();
  }

  /**
   * Serialize all work for a given leadId so that concurrent workers (or
   * overlapping worker ticks) never execute the sheet read-then-append for
   * the same enquiry at the same time. Errors from a previous attempt do not
   * block a later retry.
   */
  private async runExclusive<T>(leadId: string, task: () => Promise<T>): Promise<T> {
    const predecessor = this.lockByKey.get(leadId);
    if (predecessor) {
      // Wait for any in-flight attempt for this same leadId to finish.
      await predecessor.catch(() => {});
    }

    let resolveLock!: () => void;
    const ourLock = new Promise<void>((resolve) => {
      resolveLock = resolve;
    });
    this.lockByKey.set(leadId, ourLock);

    try {
      return await task();
    } finally {
      if (this.lockByKey.get(leadId) === ourLock) {
        this.lockByKey.delete(leadId);
      }
      resolveLock();
    }
  }

  private async processJob(job: {
    lead_id: string;
    delivery_status: string;
    attempts: number;
    next_attempt_at: string | null;
  }): Promise<void> {
    const leadId = job.lead_id;
    await this.db.markJobProcessing(leadId);

    try {
      await this.runExclusive(leadId, async () => {
        // Idempotency guard: if this enquiry ID already has a row in the
        // spreadsheet, the row was written on a prior attempt (even if the
        // backend crashed before recording delivery success). Mark success
        // and do not append again.
        const alreadyDelivered = await this.sheets.enquiryIdExists(leadId);
        if (alreadyDelivered) {
          await this.db.recordDeliveryAttempt(leadId, "success", null, null);
          return;
        }

        const lead = await this.db.getLead(leadId);
        if (!lead) {
          // Lead gone; mark job failed so it stops being retried.
          await this.db.recordDeliveryAttempt(
            leadId,
            "failed",
            "Lead not found",
            isoInSeconds(86400 * 30)
          );
          return;
        }

        // Mobile deduplication guard: if this mobile number already has a row
        // in the spreadsheet, do not append a duplicate row.
        if (this.sheets.mobileExists) {
          const duplicateMobileInSheet = await this.sheets.mobileExists(lead.mobile);
          if (duplicateMobileInSheet) {
            await this.db.recordDeliveryAttempt(leadId, "success", null, null);
            return;
          }
        }

        const row = {
          leadId: lead.lead_id,
          submissionDate: formatIstTimestamp(lead.submission_timestamp),
          fullName: lead.full_name,
          mobile: lead.mobile,
          employmentType: lead.employment_type,
          monthlyIncome: lead.net_monthly_income,
          city: lead.city,
          consent: Boolean(lead.consent),
          consentVersion: lead.consent_version,
          leadStatus: lead.lead_status,
          verificationMethod: lead.verification_method,
        };

        await this.sheets.appendLeadRow(row);
        await this.db.recordDeliveryAttempt(leadId, "success", null, null);
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const nextAttempt = isoInSeconds(backoffSeconds(job.attempts + 1));
      if (job.attempts + 1 >= MAX_ATTEMPTS) {
        await this.db.recordDeliveryAttempt(leadId, "failed", message, null);
      } else {
        await this.db.recordDeliveryAttempt(leadId, "failed", message, nextAttempt);
      }
    }
  }

  start(intervalMs = 30000): NodeJS.Timeout {
    if (this.running && this.timer) return this.timer;
    this.running = true;
    this.timer = setInterval(() => {
      void this.processDueJobs().catch((err) => {
        console.error("delivery worker error:", err);
      });
    }, intervalMs);
    return this.timer;
  }

  stop() {
    this.running = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
