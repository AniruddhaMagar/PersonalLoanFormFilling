import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { Database } from "../src/services/database";

describe("Database", () => {
  let db: Database;

  beforeEach(() => {
    db = new Database(":memory:");
  });

  afterEach(() => {
    db.close();
  });

  it("persists lead, consent, attribution, status history, and delivery job atomically", () => {
    const res = db.createLead({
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

    const stored = db.getLead(res.leadId);
    expect(stored).toBeDefined();
    expect(stored?.verification_method).toBe("turnstile_captcha");
    // Plaintext confirmation token must never be stored in the DB.
    expect(stored?.confirmation_token_hash).not.toBe(res.confirmationToken);
    const expectedHash = createHash("sha256").update(res.confirmationToken).digest("hex");
    expect(stored?.confirmation_token_hash).toBe(expectedHash);

    const consentRow = db.db
      .prepare("SELECT * FROM consent_records WHERE lead_id = ?")
      .get(res.leadId) as { consent_status: string } | undefined;
    expect(consentRow?.consent_status).toBe("given");

    const attrRow = db.db
      .prepare("SELECT * FROM lead_attribution WHERE lead_id = ?")
      .get(res.leadId) as { utm_source: string } | undefined;
    expect(attrRow?.utm_source).toBe("google");

    const jobRow = db.db
      .prepare("SELECT * FROM lead_delivery_jobs WHERE lead_id = ?")
      .get(res.leadId) as { delivery_status: string } | undefined;
    expect(jobRow?.delivery_status).toBe("pending");
  });

  it("looks up lead by hashed confirmation token and records view", () => {
    const res = db.createLead({
      fullName: "Rahul Sharma",
      mobile: "+919876543211",
      employmentType: "self_employed",
      netMonthlyIncome: 80000,
      city: "Mumbai",
      consentVersion: "v1.0",
      idempotencyKey: "idem-2",
    });

    const tokenHash = createHash("sha256").update(res.confirmationToken).digest("hex");
    const found = db.findLeadByConfirmationTokenHash(tokenHash);
    expect(found?.lead_id).toBe(res.leadId);

    db.markConfirmationViewed(tokenHash);
    const updated = db.findLeadByConfirmationTokenHash(tokenHash);
    expect(updated?.confirmation_viewed_at).toBeTruthy();
  });
});
