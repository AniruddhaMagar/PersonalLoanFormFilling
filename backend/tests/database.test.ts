import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createHash } from "node:crypto";
import type { PoolClient, QueryResult } from "pg";
import { Database, POSTGRES_SCHEMA, type PgPoolLike } from "../src/services/database";

describe("Database (SQLite local/test mode)", () => {
  let db: Database;

  beforeEach(() => {
    db = new Database(":memory:");
  });

  afterEach(async () => {
    await db.close();
  });

  it("persists lead, consent, attribution, status history, and delivery job atomically", async () => {
    const res = await db.createLead({
      fullName: "Anita Rao",
      mobile: "+919876543210",
      employmentType: "salaried",
      netMonthlyIncome: 125000,
      city: "Pune",
      consentVersion: "v1.0",
      idempotencyKey: "idem-1",
      utmSource: "google",
    });

    expect(res.leadId).toMatch(/^PL-/);
    expect(res.firstName).toBe("Anita");
    expect(res.confirmationToken).toBeTruthy();

    const stored = await db.getLead(res.leadId);
    expect(stored).toBeDefined();
    expect(stored?.verification_method).toBe("turnstile_captcha");
    expect(stored?.confirmation_token_hash).not.toBe(res.confirmationToken);
    const expectedHash = createHash("sha256").update(res.confirmationToken).digest("hex");
    expect(stored?.confirmation_token_hash).toBe(expectedHash);

    const consentRow = db.sqliteDb!
      .prepare("SELECT * FROM consent_records WHERE lead_id = ?")
      .get(res.leadId) as { consent_status: string } | undefined;
    expect(consentRow?.consent_status).toBe("given");

    const attrRow = db.sqliteDb!
      .prepare("SELECT * FROM lead_attribution WHERE lead_id = ?")
      .get(res.leadId) as { utm_source: string } | undefined;
    expect(attrRow?.utm_source).toBe("google");

    const jobRow = db.sqliteDb!
      .prepare("SELECT * FROM lead_delivery_jobs WHERE lead_id = ?")
      .get(res.leadId) as { delivery_status: string } | undefined;
    expect(jobRow?.delivery_status).toBe("pending");
  });

  it("looks up lead by hashed confirmation token and records view transactionally", async () => {
    const res = await db.createLead({
      fullName: "Rahul Sharma",
      mobile: "+919876543211",
      employmentType: "self_employed",
      netMonthlyIncome: 80000,
      city: "Mumbai",
      consentVersion: "v1.0",
      idempotencyKey: "idem-2",
    });

    const tokenHash = createHash("sha256").update(res.confirmationToken).digest("hex");
    const found = await db.findLeadByConfirmationTokenHash(tokenHash);
    expect(found?.lead_id).toBe(res.leadId);

    await db.markConfirmationViewed(tokenHash);
    const updated = await db.findLeadByConfirmationTokenHash(tokenHash);
    expect(updated?.confirmation_viewed_at).toBeTruthy();
  });
});

describe("Database (PostgreSQL mode)", () => {
  function createMockPgPool() {
    const poolQueries: Array<{ text: string; params?: unknown[] }> = [];
    const clientQueries: Array<{ text: string; params?: unknown[] }> = [];
    let failOnPattern: string | null = null;

    const mockClient = {
      query: vi.fn(async (text: string, params?: unknown[]) => {
        clientQueries.push({ text, params });
        if (failOnPattern && text.includes(failOnPattern)) {
          throw new Error("simulated pg write error");
        }
        return { rows: [], rowCount: 1 } as unknown as QueryResult;
      }),
      release: vi.fn(),
    } as unknown as PoolClient & { release: ReturnType<typeof vi.fn> };

    const mockPool: PgPoolLike = {
      query: vi.fn(async (text: string, params?: unknown[]) => {
        poolQueries.push({ text, params });
        return { rows: [], rowCount: 0 } as unknown as QueryResult;
      }),
      connect: vi.fn(async () => mockClient),
      end: vi.fn(async () => {}),
    };

    return {
      mockPool,
      mockClient,
      poolQueries,
      clientQueries,
      setFailOn: (pattern: string | null) => {
        failOnPattern = pattern;
      },
    };
  }

  it("initializes PostgreSQL schema and runs transactional createLead + commit", async () => {
    const pg = createMockPgPool();
    const db = new Database("postgresql://user:pass@localhost:5432/loans", pg.mockPool);
    expect(db.dialect).toBe("postgres");

    const res = await db.createLead({
      fullName: "Anita Rao",
      mobile: "+919876543210",
      employmentType: "salaried",
      netMonthlyIncome: 45000,
      city: "Pune",
      consentVersion: "v1.0",
      idempotencyKey: "pg-idem-1",
    });

    expect(res.leadId).toMatch(/^PL-/);
    expect(pg.poolQueries[0].text).toBe(POSTGRES_SCHEMA);

    const sqlStatements = pg.clientQueries.map((q) => q.text.trim());
    expect(sqlStatements[0]).toBe("BEGIN");
    expect(sqlStatements[1]).toContain("INSERT INTO leads");
    expect(sqlStatements[2]).toContain("INSERT INTO consent_records");
    expect(sqlStatements[3]).toContain("INSERT INTO lead_attribution");
    expect(sqlStatements[4]).toContain("INSERT INTO lead_status_history");
    expect(sqlStatements[5]).toContain("INSERT INTO lead_delivery_jobs");
    expect(sqlStatements[6]).toBe("COMMIT");
    expect(pg.mockClient.release).toHaveBeenCalledTimes(1);

    await db.close();
    expect(pg.mockPool.end).toHaveBeenCalledTimes(1);
  });

  it("rolls back PostgreSQL transaction and releases client on failure", async () => {
    const pg = createMockPgPool();
    pg.setFailOn("INSERT INTO lead_delivery_jobs");
    const db = new Database("postgres://user:pass@localhost:5432/loans", pg.mockPool);

    await expect(
      db.createLead({
        fullName: "Anita Rao",
        mobile: "+919876543210",
        employmentType: "salaried",
        netMonthlyIncome: 45000,
        city: "Pune",
        consentVersion: "v1.0",
        idempotencyKey: "pg-idem-fail",
      })
    ).rejects.toThrow("simulated pg write error");

    const sqlStatements = pg.clientQueries.map((q) => q.text.trim());
    expect(sqlStatements[0]).toBe("BEGIN");
    expect(sqlStatements[sqlStatements.length - 1]).toBe("ROLLBACK");
    expect(pg.mockClient.release).toHaveBeenCalledTimes(1);

    await db.close();
  });
});
