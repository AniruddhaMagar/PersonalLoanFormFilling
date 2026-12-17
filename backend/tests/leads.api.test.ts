import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import request from "supertest";
import { createApp, resetAppForTests } from "../src/app";
import { Database } from "../src/services/database";
import { MockSheetsAdapter } from "../src/services/sheets";
import { TurnstileService } from "../src/services/turnstile";
import { resetRateLimitForTests } from "../src/middleware/rateLimit";
import { resetIdempotencyForTests } from "../src/middleware/idempotency";

describe("Leads REST API (/api/v1/leads)", () => {
  let db: Database;
  let sheets: MockSheetsAdapter;
  let turnstile: TurnstileService;

  beforeEach(() => {
    resetAppForTests();
    resetRateLimitForTests();
    resetIdempotencyForTests();
    db = new Database(":memory:");
    sheets = new MockSheetsAdapter();
    turnstile = new TurnstileService({ secretKey: "test-secret" });
  });

  afterEach(async () => {
    resetAppForTests();
    await db.close();
  });

  const validBody = {
    fullName: "Anita Rao",
    mobile: "+919876543210",
    employmentType: "salaried",
    netMonthlyIncome: "45,000",
    city: "Pune",
    consent: true,
    consentVersion: "v1.0",
    turnstileToken: "valid-token",
    idempotencyKey: "11111111-1111-4111-8111-111111111111",
  };

  it("accepts valid enquiry, verifies Turnstile, stores lead, and looks up confirmation", async () => {
    vi.spyOn(turnstile, "verify").mockResolvedValue({ success: true, errorCodes: [] });
    const app = createApp({ database: db, sheetsAdapter: sheets, turnstileService: turnstile });

    const res = await request(app)
      .post("/api/v1/leads")
      .set("Idempotency-Key", validBody.idempotencyKey)
      .send(validBody);

    expect(res.status).toBe(201);
    expect(res.body.leadId).toMatch(/^PL-/);
    expect(res.body.confirmationToken).toBeTruthy();
    expect(res.body.redirectUrl).toBe("/thank-you");

    // Confirmation lookup returns only firstName and transactionId (no PII)
    const conf = await request(app)
      .get("/api/v1/leads/confirmation")
      .set("X-Confirmation-Token", res.body.confirmationToken);

    expect(conf.status).toBe(200);
    expect(conf.body).toEqual({
      firstName: "Anita",
      transactionId: res.body.leadId,
    });
    expect(conf.body.mobile).toBeUndefined();
    expect(conf.body.city).toBeUndefined();

    // Refreshing Thank You page still succeeds
    const confRefresh = await request(app)
      .get("/api/v1/leads/confirmation")
      .set("X-Confirmation-Token", res.body.confirmationToken);
    expect(confRefresh.status).toBe(200);
  });

  it("rejects missing/invalid fields and missing CAPTCHA", async () => {
    vi.spyOn(turnstile, "verify").mockResolvedValue({ success: true, errorCodes: [] });
    const app = createApp({ database: db, sheetsAdapter: sheets, turnstileService: turnstile });

    const missingName = await request(app)
      .post("/api/v1/leads")
      .set("Idempotency-Key", "k-1")
      .send({ ...validBody, fullName: "" });
    expect(missingName.status).toBe(400);

    const invalidMobile = await request(app)
      .post("/api/v1/leads")
      .set("Idempotency-Key", "k-2")
      .send({ ...validBody, mobile: "+9112345" });
    expect(invalidMobile.status).toBe(400);

    const invalidIncome = await request(app)
      .post("/api/v1/leads")
      .set("Idempotency-Key", "k-3")
      .send({ ...validBody, netMonthlyIncome: "0" });
    expect(invalidIncome.status).toBe(400);

    const missingConsent = await request(app)
      .post("/api/v1/leads")
      .set("Idempotency-Key", "k-4")
      .send({ ...validBody, consent: false });
    expect(missingConsent.status).toBe(400);

    const missingCaptcha = await request(app)
      .post("/api/v1/leads")
      .set("Idempotency-Key", "k-5")
      .send({ ...validBody, turnstileToken: "" });
    expect(missingCaptcha.status).toBe(400);
  });

  it("enforces idempotency replay and duplicate-mobile protection", async () => {
    vi.spyOn(turnstile, "verify").mockResolvedValue({ success: true, errorCodes: [] });
    const app = createApp({ database: db, sheetsAdapter: sheets, turnstileService: turnstile });

    const first = await request(app)
      .post("/api/v1/leads")
      .set("Idempotency-Key", "idem-replay-1")
      .send(validBody);
    expect(first.status).toBe(201);

    // Same Idempotency-Key replays cached response without creating a second lead
    const replay = await request(app)
      .post("/api/v1/leads")
      .set("Idempotency-Key", "idem-replay-1")
      .send(validBody);
    expect(replay.status).toBe(201);
    expect(replay.body.leadId).toBe(first.body.leadId);

    // Different Idempotency-Key with same mobile within 15m returns 409 duplicate_lead
    const dup = await request(app)
      .post("/api/v1/leads")
      .set("Idempotency-Key", "idem-different-2")
      .send({ ...validBody, idempotencyKey: "idem-different-2" });
    expect(dup.status).toBe(409);
    expect(dup.body.error).toBe("duplicate_lead");
  });

  it("rejects invalid confirmation tokens with 401", async () => {
    const app = createApp({ database: db, sheetsAdapter: sheets, turnstileService: turnstile });
    const res = await request(app)
      .get("/api/v1/leads/confirmation")
      .set("X-Confirmation-Token", "non-existent-token");
    expect(res.status).toBe(401);
  });

  it("fails fast in NODE_ENV=production when Google Sheets credentials are missing", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "postgresql://user:pass@localhost:5432/loans");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "0x4AAAAAAA-live-secret");
    vi.stubEnv("TOKEN_SECRET", "a-very-long-production-token-secret-32chars");
    vi.stubEnv("GOOGLE_SHEETS_SPREADSHEET_ID", "");
    vi.stubEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL", "");
    vi.stubEnv("GOOGLE_PRIVATE_KEY", "");
    resetAppForTests();

    expect(() => createApp({ database: db, turnstileService: turnstile })).toThrow(
      /Google Sheets credentials are required in production/
    );

    vi.unstubAllEnvs();
    resetAppForTests();
  });

  it("fails fast in NODE_ENV=production when DATABASE_URL is not PostgreSQL", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "file:./data/leads.sqlite");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "0x4AAAAAAA-live-secret");
    vi.stubEnv("TOKEN_SECRET", "a-very-long-production-token-secret-32chars");
    resetAppForTests();

    expect(() => createApp({ database: db, turnstileService: turnstile })).toThrow(
      /DATABASE_URL must be a PostgreSQL connection string/
    );

    vi.unstubAllEnvs();
    resetAppForTests();
  });

  it("returns clean 400 JSON on malformed JSON body without leaking internals", async () => {
    const app = createApp({ database: db, sheetsAdapter: sheets, turnstileService: turnstile });
    const res = await request(app)
      .post("/api/v1/leads")
      .set("Content-Type", "application/json")
      .send("{bad json");
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("bad_request");
    expect(JSON.stringify(res.body)).not.toContain("SyntaxError");
  });

  it("rejects always-fail and already-redeemed Cloudflare test secrets in production", () => {
    for (const secret of [
      "2x0000000000000000000000000000000AA",
      "3x0000000000000000000000000000000AA",
    ]) {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("DATABASE_URL", "postgresql://user:pass@localhost:5432/loans");
      vi.stubEnv("TURNSTILE_SECRET_KEY", secret);
      vi.stubEnv("TOKEN_SECRET", "a-very-long-production-token-secret-32chars");
      resetAppForTests();
      expect(() => createApp({ database: db, turnstileService: turnstile })).toThrow(
        /Cloudflare testing secret key cannot be used in production/
      );
      vi.unstubAllEnvs();
      resetAppForTests();
    }
  });
});
