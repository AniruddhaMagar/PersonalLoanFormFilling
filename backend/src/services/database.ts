/**
 * Database layer (SQLite for local development; PostgreSQL-ready design).
 *
 * Uses better-sqlite3 with parameterized queries only. Schema is created
 * on startup via CREATE TABLE IF NOT EXISTS migrations. All writes use an
 * explicit transaction where multiple tables are touched (lead + consent +
 * attribution + status history + delivery job).
 *
 * Tables:
 *   leads, consent_records, lead_attribution, lead_status_history,
 *   lead_delivery_jobs
 *
 * No OTP tables are created (SMS OTP removed). Confirmation tokens are
 * stored as hashes only — never plaintext.
 */

import { createRequire } from "node:module";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { deriveFirstName } from "@pl/shared";

const require = createRequire(import.meta.url);
const { DatabaseSync } = require("node:sqlite") as typeof import("node:sqlite");

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  employment_type TEXT NOT NULL CHECK (employment_type IN ('salaried','self_employed')),
  net_monthly_income INTEGER NOT NULL,
  city TEXT NOT NULL,
  consent INTEGER NOT NULL DEFAULT 1,
  consent_version TEXT NOT NULL,
  submission_timestamp TEXT NOT NULL,
  lead_status TEXT NOT NULL DEFAULT 'pending' CHECK (lead_status IN ('pending','processed','failed')),
  verification_method TEXT NOT NULL DEFAULT 'turnstile_captcha',
  confirmation_token_hash TEXT NOT NULL UNIQUE,
  confirmation_viewed_at TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  ip_address TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS consent_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id TEXT NOT NULL,
  consent_text_or_version TEXT NOT NULL,
  privacy_policy_version TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  consent_status TEXT NOT NULL DEFAULT 'given',
  FOREIGN KEY (lead_id) REFERENCES leads(lead_id)
);

CREATE TABLE IF NOT EXISTS lead_attribution (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id TEXT NOT NULL,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_term TEXT,
  utm_content TEXT,
  click_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (lead_id) REFERENCES leads(lead_id)
);

CREATE TABLE IF NOT EXISTS lead_status_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id TEXT NOT NULL,
  status TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  event_info TEXT,
  FOREIGN KEY (lead_id) REFERENCES leads(lead_id)
);

CREATE TABLE IF NOT EXISTS lead_delivery_jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id TEXT NOT NULL,
  delivery_status TEXT NOT NULL DEFAULT 'pending' CHECK (delivery_status IN ('pending','processing','success','failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TEXT NOT NULL,
  last_error TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (lead_id) REFERENCES leads(lead_id)
);

CREATE INDEX IF NOT EXISTS idx_leads_lead_id ON leads(lead_id);
CREATE INDEX IF NOT EXISTS idx_leads_idempotency_key ON leads(idempotency_key);
CREATE INDEX IF NOT EXISTS idx_leads_confirmation_token_hash ON leads(confirmation_token_hash);
CREATE INDEX IF NOT EXISTS idx_leads_mobile ON leads(mobile);
CREATE INDEX IF NOT EXISTS idx_leads_submission_timestamp ON leads(submission_timestamp);
CREATE INDEX IF NOT EXISTS idx_consent_records_lead_id ON consent_records(lead_id);
CREATE INDEX IF NOT EXISTS idx_lead_attribution_lead_id ON lead_attribution(lead_id);
CREATE INDEX IF NOT EXISTS idx_lead_status_history_lead_id ON lead_status_history(lead_id);
CREATE INDEX IF NOT EXISTS idx_lead_delivery_jobs_status ON lead_delivery_jobs(delivery_status);
CREATE INDEX IF NOT EXISTS idx_lead_delivery_jobs_next_attempt ON lead_delivery_jobs(next_attempt_at);
`;

const now = () => new Date().toISOString();

export interface CreateLeadInput {
  fullName: string;
  mobile: string; // normalized +91...
  employmentType: "salaried" | "self_employed";
  netMonthlyIncome: number;
  city: string;
  consentVersion: string;
  idempotencyKey: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  clickId?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface CreateLeadResult {
  leadId: string;
  confirmationToken: string; // plaintext, returned to caller once
  firstName: string;
}

export interface LeadRecord {
  id: number;
  lead_id: string;
  full_name: string;
  mobile: string;
  employment_type: "salaried" | "self_employed";
  net_monthly_income: number;
  city: string;
  consent: number;
  consent_version: string;
  submission_timestamp: string;
  lead_status: "pending" | "processed" | "failed";
  verification_method: string;
  confirmation_token_hash: string;
  confirmation_viewed_at: string | null;
  idempotency_key: string;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export class Database {
  public readonly db: DatabaseSyncType;
  private readonly dbPath: string;
  private closed = false;

  constructor(dbPath: string) {
    const cleanPath = dbPath.startsWith("file:") ? dbPath.slice(5) : dbPath;
    this.dbPath = cleanPath;
    if (cleanPath !== ":memory:") {
      const dir = path.dirname(cleanPath);
      if (dir && !fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
    this.db = new DatabaseSync(cleanPath);
    this.db.exec("PRAGMA journal_mode = WAL;");
    this.db.exec("PRAGMA foreign_keys = ON;");
    this.db.exec(SCHEMA);
  }

  // ------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------

  private static hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }

  private static generateLeadId(): string {
    return `PL-${randomUUID().replace(/-/g, "").slice(0, 16).toUpperCase()}`;
  }

  private static generateConfirmationToken(): string {
    return randomUUID();
  }

  // ------------------------------------------------------------------
  // Lead creation (transactional)
  // ------------------------------------------------------------------

  createLead(input: CreateLeadInput): CreateLeadResult {
    const leadId = Database.generateLeadId();
    const confirmationToken = Database.generateConfirmationToken();
    const confirmationTokenHash = Database.hashToken(confirmationToken);
    const firstName = deriveFirstName(input.fullName);
    const timestamp = now();

    const insertLead = this.db.prepare(
      `INSERT INTO leads
        (lead_id, full_name, mobile, employment_type, net_monthly_income,
         city, consent, consent_version, submission_timestamp, lead_status,
         verification_method, confirmation_token_hash, idempotency_key,
         ip_address, user_agent)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    );

    const insertConsent = this.db.prepare(
      `INSERT INTO consent_records
        (lead_id, consent_text_or_version, privacy_policy_version, timestamp, consent_status)
       VALUES (?,?,?,?,'given')`
    );

    const insertAttribution = this.db.prepare(
      `INSERT INTO lead_attribution
        (lead_id, utm_source, utm_medium, utm_campaign, utm_term, utm_content, click_id)
       VALUES (?,?,?,?,?,?,?)`
    );

    const insertStatusHistory = this.db.prepare(
      `INSERT INTO lead_status_history (lead_id, status, timestamp, event_info)
       VALUES (?,?,?,?)`
    );

    const insertDeliveryJob = this.db.prepare(
      `INSERT INTO lead_delivery_jobs
        (lead_id, delivery_status, attempts, next_attempt_at, last_error, created_at, updated_at)
       VALUES (?,'pending',0,?,NULL,?,?)`
    );

    this.db.exec("BEGIN");
    try {
      insertLead.run(
        leadId,
        input.fullName,
        input.mobile,
        input.employmentType,
        input.netMonthlyIncome,
        input.city,
        1,
        input.consentVersion,
        timestamp,
        "pending",
        "turnstile_captcha",
        confirmationTokenHash,
        input.idempotencyKey,
        input.ipAddress ?? null,
        input.userAgent ?? null
      );
      insertConsent.run(
        leadId,
        input.consentVersion,
        input.consentVersion,
        timestamp
      );
      insertAttribution.run(
        leadId,
        input.utmSource ?? null,
        input.utmMedium ?? null,
        input.utmCampaign ?? null,
        input.utmTerm ?? null,
        input.utmContent ?? null,
        input.clickId ?? null
      );
      insertStatusHistory.run(leadId, "pending", timestamp, "Lead received via turnstile_captcha verification");
      insertDeliveryJob.run(leadId, timestamp, timestamp, timestamp);
      this.db.exec("COMMIT");
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }

    return { leadId, confirmationToken, firstName };
  }

  // ------------------------------------------------------------------
  // Lookups
  // ------------------------------------------------------------------

  findLeadByIdempotencyKey(idempotencyKey: string): LeadRecord | undefined {
    return this.db
      .prepare(`SELECT * FROM leads WHERE idempotency_key = ?`)
      .get(idempotencyKey) as LeadRecord | undefined;
  }

  findLeadByMobile(mobile: string): LeadRecord | undefined {
    return this.db
      .prepare(
        `SELECT * FROM leads WHERE mobile = ? ORDER BY id DESC LIMIT 1`
      )
      .get(mobile) as LeadRecord | undefined;
  }

  findRecentLeadByMobile(mobile: string, windowMs = 15 * 60 * 1000): LeadRecord | undefined {
    const cutoff = new Date(Date.now() - windowMs).toISOString();
    return this.db
      .prepare(
        `SELECT * FROM leads WHERE mobile = ? AND submission_timestamp >= ? ORDER BY id DESC LIMIT 1`
      )
      .get(mobile, cutoff) as LeadRecord | undefined;
  }

  findLeadByConfirmationTokenHash(tokenHash: string): LeadRecord | undefined {
    return this.db
      .prepare(`SELECT * FROM leads WHERE confirmation_token_hash = ?`)
      .get(tokenHash) as LeadRecord | undefined;
  }

  getLead(leadId: string): LeadRecord | undefined {
    return this.db
      .prepare(`SELECT * FROM leads WHERE lead_id = ?`)
      .get(leadId) as LeadRecord | undefined;
  }

  markConfirmationViewed(tokenHash: string): void {
    const updatedAt = now();
    const lead = this.findLeadByConfirmationTokenHash(tokenHash);
    if (!lead || lead.confirmation_viewed_at) return;
    this.db
      .prepare(
        `UPDATE leads SET confirmation_viewed_at = ? WHERE confirmation_token_hash = ? AND confirmation_viewed_at IS NULL`
      )
      .run(updatedAt, tokenHash);
    this.db
      .prepare(
        `INSERT INTO lead_status_history (lead_id, status, timestamp, event_info)
         VALUES (?, ?, ?, 'Thank You confirmation viewed')`
      )
      .run(lead.lead_id, lead.lead_status, updatedAt);
  }

  resetFailedJobs(): number {
    const updatedAt = now();
    const res = this.db
      .prepare(
        `UPDATE lead_delivery_jobs
         SET delivery_status = 'pending', next_attempt_at = ?, updated_at = ?
         WHERE delivery_status = 'failed'`
      )
      .run(updatedAt, updatedAt);
    return Number(res.changes);
  }

  recoverStuckProcessingJobs(): number {
    const updatedAt = now();
    const res = this.db
      .prepare(
        `UPDATE lead_delivery_jobs
         SET delivery_status = 'pending', next_attempt_at = ?, updated_at = ?
         WHERE delivery_status = 'processing'`
      )
      .run(updatedAt, updatedAt);
    return Number(res.changes);
  }

  // Mark a delivery job result
  recordDeliveryAttempt(
    leadId: string,
    status: "success" | "failed",
    error: string | null,
    nextAttemptAt: string | null
  ) {
    const updatedAt = now();
    this.db.prepare(
      `UPDATE lead_delivery_jobs
       SET delivery_status = ?, attempts = attempts + 1,
           next_attempt_at = COALESCE(?, next_attempt_at),
           last_error = ?, updated_at = ?
       WHERE lead_id = ?`
    ).run(status, nextAttemptAt ?? null, error, updatedAt, leadId);

    if (status === "success") {
      this.db.prepare(
        `UPDATE leads SET lead_status = 'processed' WHERE lead_id = ?`
      ).run(leadId);
      this.db.prepare(
        `INSERT INTO lead_status_history (lead_id, status, timestamp, event_info)
         VALUES (?, 'processed', ?, 'Delivered to Google Sheets')`
      ).run(leadId, updatedAt);
    }
  }

  // Pending jobs eligible for retry (recovery after restart)
  getDuePendingJobs(limit = 50) {
    const timestamp = now();
    return this.db
      .prepare(
        `SELECT * FROM lead_delivery_jobs
         WHERE delivery_status IN ('pending','failed')
           AND (next_attempt_at IS NULL OR next_attempt_at <= ?)
         ORDER BY next_attempt_at IS NULL, next_attempt_at ASC
         LIMIT ?`
      )
      .all(timestamp, limit);
  }

  markJobProcessing(leadId: string) {
    const updatedAt = now();
    this.db.prepare(
      `UPDATE lead_delivery_jobs
       SET delivery_status = 'processing', updated_at = ?
       WHERE lead_id = ? AND delivery_status IN ('pending', 'failed')`
    ).run(updatedAt, leadId);
  }

  close() {
    if (!this.closed) {
      this.closed = true;
      this.db.close();
    }
  }
}
