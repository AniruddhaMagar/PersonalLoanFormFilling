/**
 * Database layer: PostgreSQL (`pg`) for production + SQLite (`node:sqlite`)
 * for zero-setup local development and unit tests.
 *
 * Uses parameterized queries exclusively and runs idempotent schema migrations
 * (`CREATE TABLE IF NOT EXISTS` + `CREATE INDEX IF NOT EXISTS`) on init().
 * Multi-table writes (createLead, markConfirmationViewed, recordDeliveryAttempt)
 * run inside explicit transactions (`BEGIN` / `COMMIT` / `ROLLBACK`).
 *
 * Confirmation tokens are stored as SHA-256 hashes only — never plaintext.
 */

import { createRequire } from "node:module";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { Pool, type PoolClient, type QueryResult } from "pg";
import { deriveFirstName } from "@pl/shared";

const require = createRequire(import.meta.url);
const { DatabaseSync } = require("node:sqlite") as typeof import("node:sqlite");

const SQLITE_SCHEMA = `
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

export const POSTGRES_SCHEMA = `
CREATE TABLE IF NOT EXISTS leads (
  id SERIAL PRIMARY KEY,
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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS consent_records (
  id SERIAL PRIMARY KEY,
  lead_id TEXT NOT NULL REFERENCES leads(lead_id),
  consent_text_or_version TEXT NOT NULL,
  privacy_policy_version TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  consent_status TEXT NOT NULL DEFAULT 'given'
);

CREATE TABLE IF NOT EXISTS lead_attribution (
  id SERIAL PRIMARY KEY,
  lead_id TEXT NOT NULL REFERENCES leads(lead_id),
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_term TEXT,
  utm_content TEXT,
  click_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lead_status_history (
  id SERIAL PRIMARY KEY,
  lead_id TEXT NOT NULL REFERENCES leads(lead_id),
  status TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  event_info TEXT
);

CREATE TABLE IF NOT EXISTS lead_delivery_jobs (
  id SERIAL PRIMARY KEY,
  lead_id TEXT NOT NULL REFERENCES leads(lead_id),
  delivery_status TEXT NOT NULL DEFAULT 'pending' CHECK (delivery_status IN ('pending','processing','success','failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TEXT NOT NULL,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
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

export function isPostgresUrl(url: string): boolean {
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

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

export interface DeliveryJobRecord {
  id: number;
  lead_id: string;
  delivery_status: "pending" | "processing" | "success" | "failed";
  attempts: number;
  next_attempt_at: string;
  last_error: string | null;
  created_at: string;
  updated_at: string;
}

export interface PgPoolLike {
  query(text: string, params?: unknown[]): Promise<QueryResult>;
  connect(): Promise<PoolClient>;
  end(): Promise<void>;
}

/**
 * Unified async database service backed by PostgreSQL (`pg`) in production
 * or SQLite (`node:sqlite`) for local development and unit tests.
 */
export class Database {
  public readonly dialect: "postgres" | "sqlite";
  public readonly sqliteDb: DatabaseSyncType | null = null;
  public readonly pgPool: PgPoolLike | null = null;
  private initPromise: Promise<void> | null = null;
  private closed = false;

  constructor(databaseUrl: string, pgPoolOverride?: PgPoolLike) {
    if (isPostgresUrl(databaseUrl)) {
      this.dialect = "postgres";
      const needsSsl =
        process.env.NODE_ENV === "production" ||
        databaseUrl.includes("sslmode=require");
      this.pgPool =
        pgPoolOverride ??
        new Pool({
          connectionString: databaseUrl,
          ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
          max: 10,
          idleTimeoutMillis: 30_000,
          connectionTimeoutMillis: 10_000,
        });
    } else {
      this.dialect = "sqlite";
      const cleanPath = databaseUrl.startsWith("file:")
        ? databaseUrl.slice(5)
        : databaseUrl;
      if (cleanPath !== ":memory:") {
        const dir = path.dirname(cleanPath);
        if (dir && !fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
      }
      this.sqliteDb = new DatabaseSync(cleanPath);
      this.sqliteDb.exec(SQLITE_SCHEMA);
    }
  }

  /** Ensure schema migrations have completed before running queries. */
  async init(): Promise<void> {
    if (this.dialect === "sqlite") return;
    if (!this.initPromise) {
      this.initPromise = this.pgPool!.query(POSTGRES_SCHEMA).then(() => undefined);
    }
    return this.initPromise;
  }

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

  async createLead(input: CreateLeadInput): Promise<CreateLeadResult> {
    await this.init();
    const leadId = Database.generateLeadId();
    const confirmationToken = Database.generateConfirmationToken();
    const confirmationTokenHash = Database.hashToken(confirmationToken);
    const firstName = deriveFirstName(input.fullName);
    const timestamp = now();

    if (this.dialect === "postgres") {
      const client = await this.pgPool!.connect();
      try {
        await client.query("BEGIN");
        await client.query(
          `INSERT INTO leads
            (lead_id, full_name, mobile, employment_type, net_monthly_income,
             city, consent, consent_version, submission_timestamp, lead_status,
             verification_method, confirmation_token_hash, idempotency_key,
             ip_address, user_agent)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
          [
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
            input.userAgent ?? null,
          ]
        );
        await client.query(
          `INSERT INTO consent_records
            (lead_id, consent_text_or_version, privacy_policy_version, timestamp, consent_status)
           VALUES ($1,$2,$3,$4,'given')`,
          [leadId, input.consentVersion, input.consentVersion, timestamp]
        );
        await client.query(
          `INSERT INTO lead_attribution
            (lead_id, utm_source, utm_medium, utm_campaign, utm_term, utm_content, click_id)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [
            leadId,
            input.utmSource ?? null,
            input.utmMedium ?? null,
            input.utmCampaign ?? null,
            input.utmTerm ?? null,
            input.utmContent ?? null,
            input.clickId ?? null,
          ]
        );
        await client.query(
          `INSERT INTO lead_status_history (lead_id, status, timestamp, event_info)
           VALUES ($1,$2,$3,$4)`,
          [leadId, "pending", timestamp, "Lead received via turnstile_captcha verification"]
        );
        await client.query(
          `INSERT INTO lead_delivery_jobs
            (lead_id, delivery_status, attempts, next_attempt_at, last_error, created_at, updated_at)
           VALUES ($1,'pending',0,$2,NULL,$3,$4)`,
          [leadId, timestamp, timestamp, timestamp]
        );
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        throw err;
      } finally {
        client.release();
      }
      return { leadId, confirmationToken, firstName };
    }

    const db = this.sqliteDb!;
    db.exec("BEGIN");
    try {
      db.prepare(
        `INSERT INTO leads
          (lead_id, full_name, mobile, employment_type, net_monthly_income,
           city, consent, consent_version, submission_timestamp, lead_status,
           verification_method, confirmation_token_hash, idempotency_key,
           ip_address, user_agent)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
      ).run(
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
      db.prepare(
        `INSERT INTO consent_records
          (lead_id, consent_text_or_version, privacy_policy_version, timestamp, consent_status)
         VALUES (?,?,?,?,'given')`
      ).run(leadId, input.consentVersion, input.consentVersion, timestamp);
      db.prepare(
        `INSERT INTO lead_attribution
          (lead_id, utm_source, utm_medium, utm_campaign, utm_term, utm_content, click_id)
         VALUES (?,?,?,?,?,?,?)`
      ).run(
        leadId,
        input.utmSource ?? null,
        input.utmMedium ?? null,
        input.utmCampaign ?? null,
        input.utmTerm ?? null,
        input.utmContent ?? null,
        input.clickId ?? null
      );
      db.prepare(
        `INSERT INTO lead_status_history (lead_id, status, timestamp, event_info)
         VALUES (?,?,?,?)`
      ).run(leadId, "pending", timestamp, "Lead received via turnstile_captcha verification");
      db.prepare(
        `INSERT INTO lead_delivery_jobs
          (lead_id, delivery_status, attempts, next_attempt_at, last_error, created_at, updated_at)
         VALUES (?,'pending',0,?,NULL,?,?)`
      ).run(leadId, timestamp, timestamp, timestamp);
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
    return { leadId, confirmationToken, firstName };
  }

  // ------------------------------------------------------------------
  // Lookups
  // ------------------------------------------------------------------

  async findLeadByIdempotencyKey(idempotencyKey: string): Promise<LeadRecord | undefined> {
    await this.init();
    if (this.dialect === "postgres") {
      const res = await this.pgPool!.query(
        `SELECT * FROM leads WHERE idempotency_key = $1`,
        [idempotencyKey]
      );
      return res.rows[0] as LeadRecord | undefined;
    }
    return this.sqliteDb!
      .prepare(`SELECT * FROM leads WHERE idempotency_key = ?`)
      .get(idempotencyKey) as LeadRecord | undefined;
  }

  async findLeadByMobile(mobile: string): Promise<LeadRecord | undefined> {
    await this.init();
    if (this.dialect === "postgres") {
      const res = await this.pgPool!.query(
        `SELECT * FROM leads WHERE mobile = $1 ORDER BY id DESC LIMIT 1`,
        [mobile]
      );
      return res.rows[0] as LeadRecord | undefined;
    }
    return this.sqliteDb!
      .prepare(`SELECT * FROM leads WHERE mobile = ? ORDER BY id DESC LIMIT 1`)
      .get(mobile) as LeadRecord | undefined;
  }

  async findRecentLeadByMobile(
    mobile: string,
    windowMs = 15 * 60 * 1000
  ): Promise<LeadRecord | undefined> {
    await this.init();
    const cutoff = new Date(Date.now() - windowMs).toISOString();
    if (this.dialect === "postgres") {
      const res = await this.pgPool!.query(
        `SELECT * FROM leads WHERE mobile = $1 AND submission_timestamp >= $2 ORDER BY id DESC LIMIT 1`,
        [mobile, cutoff]
      );
      return res.rows[0] as LeadRecord | undefined;
    }
    return this.sqliteDb!
      .prepare(
        `SELECT * FROM leads WHERE mobile = ? AND submission_timestamp >= ? ORDER BY id DESC LIMIT 1`
      )
      .get(mobile, cutoff) as LeadRecord | undefined;
  }

  async findLeadByConfirmationTokenHash(
    tokenHash: string
  ): Promise<LeadRecord | undefined> {
    await this.init();
    if (this.dialect === "postgres") {
      const res = await this.pgPool!.query(
        `SELECT * FROM leads WHERE confirmation_token_hash = $1`,
        [tokenHash]
      );
      return res.rows[0] as LeadRecord | undefined;
    }
    return this.sqliteDb!
      .prepare(`SELECT * FROM leads WHERE confirmation_token_hash = ?`)
      .get(tokenHash) as LeadRecord | undefined;
  }

  async getLead(leadId: string): Promise<LeadRecord | undefined> {
    await this.init();
    if (this.dialect === "postgres") {
      const res = await this.pgPool!.query(
        `SELECT * FROM leads WHERE lead_id = $1`,
        [leadId]
      );
      return res.rows[0] as LeadRecord | undefined;
    }
    return this.sqliteDb!
      .prepare(`SELECT * FROM leads WHERE lead_id = ?`)
      .get(leadId) as LeadRecord | undefined;
  }

  async markConfirmationViewed(tokenHash: string): Promise<void> {
    await this.init();
    const updatedAt = now();
    const lead = await this.findLeadByConfirmationTokenHash(tokenHash);
    if (!lead || lead.confirmation_viewed_at) return;

    if (this.dialect === "postgres") {
      const client = await this.pgPool!.connect();
      try {
        await client.query("BEGIN");
        await client.query(
          `UPDATE leads SET confirmation_viewed_at = $1 WHERE confirmation_token_hash = $2 AND confirmation_viewed_at IS NULL`,
          [updatedAt, tokenHash]
        );
        await client.query(
          `INSERT INTO lead_status_history (lead_id, status, timestamp, event_info)
           VALUES ($1, $2, $3, 'Thank You confirmation viewed')`,
          [lead.lead_id, lead.lead_status, updatedAt]
        );
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        throw err;
      } finally {
        client.release();
      }
      return;
    }

    const db = this.sqliteDb!;
    db.exec("BEGIN");
    try {
      db.prepare(
        `UPDATE leads SET confirmation_viewed_at = ? WHERE confirmation_token_hash = ? AND confirmation_viewed_at IS NULL`
      ).run(updatedAt, tokenHash);
      db.prepare(
        `INSERT INTO lead_status_history (lead_id, status, timestamp, event_info)
         VALUES (?, ?, ?, 'Thank You confirmation viewed')`
      ).run(lead.lead_id, lead.lead_status, updatedAt);
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  // ------------------------------------------------------------------
  // Delivery job lifecycle
  // ------------------------------------------------------------------

  async resetFailedJobs(): Promise<number> {
    await this.init();
    const updatedAt = now();
    if (this.dialect === "postgres") {
      const res = await this.pgPool!.query(
        `UPDATE lead_delivery_jobs
         SET delivery_status = 'pending', next_attempt_at = $1, updated_at = $2
         WHERE delivery_status = 'failed'`,
        [updatedAt, updatedAt]
      );
      return res.rowCount ?? 0;
    }
    const res = this.sqliteDb!
      .prepare(
        `UPDATE lead_delivery_jobs
         SET delivery_status = 'pending', next_attempt_at = ?, updated_at = ?
         WHERE delivery_status = 'failed'`
      )
      .run(updatedAt, updatedAt);
    return Number(res.changes);
  }

  async recoverStuckProcessingJobs(): Promise<number> {
    await this.init();
    const updatedAt = now();
    if (this.dialect === "postgres") {
      const res = await this.pgPool!.query(
        `UPDATE lead_delivery_jobs
         SET delivery_status = 'pending', next_attempt_at = $1, updated_at = $2
         WHERE delivery_status = 'processing'`,
        [updatedAt, updatedAt]
      );
      return res.rowCount ?? 0;
    }
    const res = this.sqliteDb!
      .prepare(
        `UPDATE lead_delivery_jobs
         SET delivery_status = 'pending', next_attempt_at = ?, updated_at = ?
         WHERE delivery_status = 'processing'`
      )
      .run(updatedAt, updatedAt);
    return Number(res.changes);
  }

  async recordDeliveryAttempt(
    leadId: string,
    status: "success" | "failed",
    error: string | null,
    nextAttemptAt: string | null
  ): Promise<void> {
    await this.init();
    const updatedAt = now();

    if (this.dialect === "postgres") {
      const client = await this.pgPool!.connect();
      try {
        await client.query("BEGIN");
        await client.query(
          `UPDATE lead_delivery_jobs
           SET delivery_status = $1, attempts = attempts + 1,
               next_attempt_at = COALESCE($2, next_attempt_at),
               last_error = $3, updated_at = $4
           WHERE lead_id = $5`,
          [status, nextAttemptAt ?? null, error, updatedAt, leadId]
        );
        if (status === "success") {
          await client.query(
            `UPDATE leads SET lead_status = 'processed' WHERE lead_id = $1`,
            [leadId]
          );
          await client.query(
            `INSERT INTO lead_status_history (lead_id, status, timestamp, event_info)
             VALUES ($1, 'processed', $2, 'Delivered to Google Sheets')`,
            [leadId, updatedAt]
          );
        }
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        throw err;
      } finally {
        client.release();
      }
      return;
    }

    const db = this.sqliteDb!;
    db.exec("BEGIN");
    try {
      db.prepare(
        `UPDATE lead_delivery_jobs
         SET delivery_status = ?, attempts = attempts + 1,
             next_attempt_at = COALESCE(?, next_attempt_at),
             last_error = ?, updated_at = ?
         WHERE lead_id = ?`
      ).run(status, nextAttemptAt ?? null, error, updatedAt, leadId);

      if (status === "success") {
        db.prepare(
          `UPDATE leads SET lead_status = 'processed' WHERE lead_id = ?`
        ).run(leadId);
        db.prepare(
          `INSERT INTO lead_status_history (lead_id, status, timestamp, event_info)
           VALUES (?, 'processed', ?, 'Delivered to Google Sheets')`
        ).run(leadId, updatedAt);
      }
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  async getDuePendingJobs(limit = 50): Promise<DeliveryJobRecord[]> {
    await this.init();
    const timestamp = now();
    if (this.dialect === "postgres") {
      const res = await this.pgPool!.query(
        `SELECT * FROM lead_delivery_jobs
         WHERE delivery_status IN ('pending','failed')
           AND (next_attempt_at IS NULL OR next_attempt_at <= $1)
         ORDER BY (next_attempt_at IS NULL), next_attempt_at ASC
         LIMIT $2`,
        [timestamp, limit]
      );
      return res.rows as DeliveryJobRecord[];
    }
    return this.sqliteDb!
      .prepare(
        `SELECT * FROM lead_delivery_jobs
         WHERE delivery_status IN ('pending','failed')
           AND (next_attempt_at IS NULL OR next_attempt_at <= ?)
         ORDER BY next_attempt_at IS NULL, next_attempt_at ASC
         LIMIT ?`
      )
      .all(timestamp, limit) as unknown as DeliveryJobRecord[];
  }

  async markJobProcessing(leadId: string): Promise<void> {
    await this.init();
    const updatedAt = now();
    if (this.dialect === "postgres") {
      await this.pgPool!.query(
        `UPDATE lead_delivery_jobs
         SET delivery_status = 'processing', updated_at = $1
         WHERE lead_id = $2 AND delivery_status IN ('pending', 'failed')`,
        [updatedAt, leadId]
      );
      return;
    }
    this.sqliteDb!
      .prepare(
        `UPDATE lead_delivery_jobs
         SET delivery_status = 'processing', updated_at = ?
         WHERE lead_id = ? AND delivery_status IN ('pending', 'failed')`
      )
      .run(updatedAt, leadId);
  }

  async close(): Promise<void> {
    if (this.closed) return;
    this.closed = true;
    if (this.pgPool) {
      await this.pgPool.end();
    }
    if (this.sqliteDb) {
      this.sqliteDb.close();
    }
  }
}
