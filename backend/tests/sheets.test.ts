import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Database } from "../src/services/database";
import { DeliveryService, formatIstTimestamp } from "../src/services/delivery";
import {
  MockSheetsAdapter,
  SHEET_HEADERS,
  GoogleSheetsAdapter,
  type LeadDeliveryRow,
} from "../src/services/sheets";

const DUMMY_ENV = {
  spreadsheetId: "dummy-spreadsheet-id",
  sheetName: "Enquiries",
  serviceAccountEmail: "dummy@test.com",
  privateKey: "dummy-private-key",
};

function mockClient(getReturn: unknown) {
  return {
    spreadsheets: {
      values: {
        get: vi.fn().mockResolvedValue({ data: { values: [getReturn] } }),
        update: vi.fn().mockResolvedValue({}),
      },
    },
  } as any;
}

describe("DeliveryService & Google Sheets Adapter", () => {
  let db: Database;
  let sheets: MockSheetsAdapter;
  let delivery: DeliveryService;

  beforeEach(() => {
    db = new Database(":memory:");
    sheets = new MockSheetsAdapter();
    delivery = new DeliveryService(db, sheets);
  });

  afterEach(async () => {
    delivery.stop();
    await db.close();
  });

  it("uses exactly 9 headers", async () => {
    expect(SHEET_HEADERS).toHaveLength(9);
    expect(SHEET_HEADERS).toEqual([
      "Date Submitted",
      "Enquiry ID",
      "Full Name",
      "Mobile",
      "Employment Type",
      "Monthly Income",
      "City",
      "Consent",
      "Enquiry Status",
    ]);
  });

  it("formats UTC timestamps into Indian Standard Time (IST) for Google Sheets", () => {
    expect(formatIstTimestamp("2026-12-19T03:01:59.234Z")).toBe(
      "2026-12-19 08:31:59 AM IST"
    );
    expect(formatIstTimestamp("2026-12-19T12:26:35.000Z")).toBe(
      "2026-12-19 05:56:35 PM IST"
    );
  });

  it("delivers one row per unique lead with exact 9-column mapping", async () => {
    const created = await db.createLead({
      fullName: "Anita Rao",
      mobile: "+919876543210",
      employmentType: "salaried",
      netMonthlyIncome: 125000,
      city: "Pune",
      consentVersion: "v1.0",
      idempotencyKey: "sheets-1",
    });

    const count = await delivery.processDueJobs();
    expect(count).toBe(1);
    expect(sheets.rows).toHaveLength(1);

    const row: LeadDeliveryRow = sheets.rows[0];
    expect(row).toMatchObject({
      submissionDate: expect.any(String),
      leadId: created.leadId,
      fullName: "Anita Rao",
      mobile: "+919876543210",
      employmentType: "salaried",
      monthlyIncome: 125000,
      city: "Pune",
      consent: true,
      leadStatus: expect.any(String),
    });

    // Running again does not append a duplicate row
    const secondCount = await delivery.processDueJobs();
    expect(secondCount).toBe(0);
    expect(sheets.rows).toHaveLength(1);
  });

  it("handles temporary failures and quota errors with retry and recovery", async () => {
    const created = await db.createLead({
      fullName: "Vikram Patel",
      mobile: "+919876543212",
      employmentType: "self_employed",
      netMonthlyIncome: 95000,
      city: "Ahmedabad",
      consentVersion: "v1.0",
      idempotencyKey: "sheets-2",
    });

    // Simulate quota error (429) on first attempt
    sheets.failAfterCalls = 0;
    await delivery.processDueJobs();
    expect(sheets.rows).toHaveLength(0);

    const jobAfterFail = db.sqliteDb!
      .prepare("SELECT * FROM lead_delivery_jobs WHERE lead_id = ?")
      .get(created.leadId) as { delivery_status: string; attempts: number; last_error: string };
    expect(jobAfterFail.delivery_status).toBe("failed");
    expect(jobAfterFail.attempts).toBe(1);
    expect(jobAfterFail.last_error).toContain("quota");

    // Simulate restart + retryFailedJobs recovery
    sheets.failAfterCalls = null;
    const resetCount = await delivery.retryFailedJobs();
    expect(resetCount).toBe(1);

    await delivery.processDueJobs();
    expect(sheets.rows).toHaveLength(1);
    expect(sheets.rows[0].leadId).toBe(created.leadId);
  });

  it("recovers stuck processing jobs after backend restart", async () => {
    const created = await db.createLead({
      fullName: "Meera Nair",
      mobile: "+919876543213",
      employmentType: "salaried",
      netMonthlyIncome: 60000,
      city: "Kochi",
      consentVersion: "v1.0",
      idempotencyKey: "sheets-3",
    });

    // Simulate crash mid-processing
    await db.markJobProcessing(created.leadId);

    const processed = await delivery.processDueJobs();
    expect(processed).toBe(1);
    expect(sheets.rows).toHaveLength(1);
  });

  // ------------------------------------------------------------------
  // ensureHeaders behaviour (no real Google API, mock client only)
  // ------------------------------------------------------------------

  it("creates the 9 headers when the spreadsheet is completely blank", async () => {
    const client = mockClient(undefined);
    const adapter = new GoogleSheetsAdapter(DUMMY_ENV, client as any);

    await adapter.ensureHeaders();

    expect(client.spreadsheets.values.get).toHaveBeenCalledTimes(1);
    expect(client.spreadsheets.values.update).toHaveBeenCalledTimes(1);
    const updateCall = client.spreadsheets.values.update.mock.calls[0][0];
    expect(updateCall.range).toBe("Enquiries!A1:I1");
    expect(updateCall.requestBody.values[0]).toEqual(SHEET_HEADERS);
  });

  it("preserves existing headers when they exactly match", async () => {
    const client = mockClient([...SHEET_HEADERS]);
    const adapter = new GoogleSheetsAdapter(DUMMY_ENV, client as any);

    await adapter.ensureHeaders();

    expect(client.spreadsheets.values.get).toHaveBeenCalledTimes(1);
    expect(client.spreadsheets.values.update).not.toHaveBeenCalled();
  });

  it("throws on mismatched headers instead of overwriting them", async () => {
    const mismatched = [
      "Date Submitted",
      "Enquiry ID",
      "Full Name",
      "Mobile",
      "Employment Type",
      "Monthly Income",
      "City",
      "Consent",
      "Wrong Status",
    ];
    const client = mockClient(mismatched);
    const adapter = new GoogleSheetsAdapter(DUMMY_ENV, client as any);

    await expect(adapter.ensureHeaders()).rejects.toThrow(/do not match expected schema/);
    expect(client.spreadsheets.values.update).not.toHaveBeenCalled();
  });

  it("throws when headers partially match but are missing columns", async () => {
    const partial = ["Date Submitted", "Enquiry ID"];
    const client = mockClient(partial);
    const adapter = new GoogleSheetsAdapter(DUMMY_ENV, client as any);

    await expect(adapter.ensureHeaders()).rejects.toThrow(/do not match expected schema/);
    expect(client.spreadsheets.values.update).not.toHaveBeenCalled();
  });

  // ------------------------------------------------------------------
  // Direct appendLeadRow() tests with mocked Google Sheets API client
  // ------------------------------------------------------------------

  it("appendLeadRow sends exactly 9 values in column order to Enquiries!A:I", async () => {
    const append = vi.fn().mockResolvedValue({});
    const client = {
      spreadsheets: {
        values: {
          get: vi.fn().mockResolvedValue({ data: { values: [[...SHEET_HEADERS]] } }),
          append,
          update: vi.fn().mockResolvedValue({}),
        },
      },
    } as any;

    const adapter = new GoogleSheetsAdapter(DUMMY_ENV, client);

    const row: LeadDeliveryRow = {
      leadId: "PL-123",
      submissionDate: "2026-12-16T10:00:00Z",
      fullName: "Anita Rao",
      mobile: "+919876543210",
      employmentType: "salaried",
      monthlyIncome: 125000,
      city: "Pune",
      consent: true,
      consentVersion: "v1.0",
      leadStatus: "pending",
      verificationMethod: "turnstile_captcha",
    };

    await adapter.appendLeadRow(row);

    // Headers are read once; existing matching headers are not overwritten.
    expect(client.spreadsheets.values.update).not.toHaveBeenCalled();

    // Exactly one append call.
    expect(append).toHaveBeenCalledTimes(1);

    const appendCall = append.mock.calls[0][0];
    expect(appendCall.spreadsheetId).toBe(DUMMY_ENV.spreadsheetId);
    expect(appendCall.range).toBe("Enquiries!A:I");
    expect(appendCall.valueInputOption).toBe("USER_ENTERED");
    expect(appendCall.insertDataOption).toBe("INSERT_ROWS");

    const values = appendCall.requestBody.values[0];
    expect(values).toHaveLength(9);
    expect(values).toEqual([
      "2026-12-16T10:00:00Z", // Date Submitted
      "PL-123",              // Enquiry ID
      "Anita Rao",           // Full Name
      "+919876543210",       // Mobile
      "salaried",            // Employment Type
      125000,                // Monthly Income
      "Pune",                // City
      "Yes",                 // Consent (converted from boolean)
      "pending",             // Enquiry Status
    ]);
  });

  it("appendLeadRow converts consent false to No", async () => {
    const append = vi.fn().mockResolvedValue({});
    const client = {
      spreadsheets: {
        values: {
          get: vi.fn().mockResolvedValue({ data: { values: [[...SHEET_HEADERS]] } }),
          append,
          update: vi.fn().mockResolvedValue({}),
        },
      },
    } as any;

    const adapter = new GoogleSheetsAdapter(DUMMY_ENV, client);

    const row: LeadDeliveryRow = {
      leadId: "PL-456",
      submissionDate: "2026-12-16T11:00:00Z",
      fullName: "Vikram Patel",
      mobile: "+919876543211",
      employmentType: "self_employed",
      monthlyIncome: 95000,
      city: "Ahmedabad",
      consent: false,
      consentVersion: "v1.0",
      leadStatus: "pending",
      verificationMethod: "turnstile_captcha",
    };

    await adapter.appendLeadRow(row);

    const values = append.mock.calls[0][0].requestBody.values[0];
    expect(values[7]).toBe("No"); // Consent column
  });

  // ------------------------------------------------------------------
  // enquiryIdExists (idempotency guard before append)
  // ------------------------------------------------------------------

  it("MockSheetsAdapter.enquiryIdExists reflects rows held in memory", async () => {
    expect(await sheets.enquiryIdExists("PL-000")).toBe(false);

    sheets.rows.push({
      leadId: "PL-000",
      submissionDate: "2026-12-16T10:00:00Z",
      fullName: "Anyone",
      mobile: "+919876543219",
      employmentType: "salaried",
      monthlyIncome: 50000,
      city: "Delhi",
      consent: true,
      consentVersion: "v1.0",
      leadStatus: "pending",
      verificationMethod: "turnstile_captcha",
    });

    expect(await sheets.enquiryIdExists("PL-000")).toBe(true);
    expect(await sheets.enquiryIdExists("PL-999")).toBe(false);
  });

  it("GoogleSheetsAdapter.enquiryIdExists reads column B (Enquiry ID)", async () => {
    const get = vi.fn().mockResolvedValue({
      data: { values: [["PL-001"], ["PL-002"]] },
    });
    const client = {
      spreadsheets: {
        values: {
          get,
          update: vi.fn().mockResolvedValue({}),
        },
      },
    } as any;

    const adapter = new GoogleSheetsAdapter(DUMMY_ENV, client);

    expect(await adapter.enquiryIdExists("PL-001")).toBe(true);
    expect(await adapter.enquiryIdExists("PL-002")).toBe(true);
    expect(await adapter.enquiryIdExists("PL-999")).toBe(false);

    expect(get).toHaveBeenCalledWith({
      spreadsheetId: DUMMY_ENV.spreadsheetId,
      range: "Enquiries!B:B",
    });
  });

  // ------------------------------------------------------------------
  // Duplicate-protection scenarios
  // ------------------------------------------------------------------

  it("does not insert a duplicate row when the same lead is delivered again", async () => {
    const created = await db.createLead({
      fullName: "Ravi Mehta",
      mobile: "+919876543214",
      employmentType: "salaried",
      netMonthlyIncome: 70000,
      city: "Jaipur",
      consentVersion: "v1.0",
      idempotencyKey: "dedup-1",
    });

    const first = await delivery.processDueJobs();
    expect(first).toBe(1);
    expect(sheets.rows).toHaveLength(1);
    expect(sheets.rows[0].leadId).toBe(created.leadId);

    // Row already written and job already marked success: nothing due now.
    const second = await delivery.processDueJobs();
    expect(second).toBe(0);
    expect(sheets.rows).toHaveLength(1);
  });

  it("does not duplicate when the sheet write succeeded but the DB success record was not written", async () => {
    const created = await db.createLead({
      fullName: "Sneha Iyer",
      mobile: "+919876543215",
      employmentType: "self_employed",
      netMonthlyIncome: 110000,
      city: "Coimbatore",
      consentVersion: "v1.0",
      idempotencyKey: "dedup-2",
    });

    const sheets2 = new MockSheetsAdapter();
    const delivery2 = new DeliveryService(db, sheets2);

    // Simulate: Google Sheets already received the row from a prior attempt,
    // but the backend crashed before recording delivery success, so the job
    // is still marked failed. Retry must find the existing row and mark
    // success without appending a second row.
    sheets2.rows.push({
      leadId: created.leadId,
      submissionDate: "2026-12-16T10:00:00Z",
      fullName: "Sneha Iyer",
      mobile: "+919876543215",
      employmentType: "self_employed",
      monthlyIncome: 110000,
      city: "Coimbatore",
      consent: true,
      consentVersion: "v1.0",
      leadStatus: "pending",
      verificationMethod: "turnstile_captcha",
    });

    // Put the delivery job into failed state with a due next_attempt_at.
    db.sqliteDb!
      .prepare(
        `UPDATE lead_delivery_jobs
         SET delivery_status = 'failed', next_attempt_at = datetime('now'), updated_at = datetime('now')
         WHERE lead_id = ?`
      )
      .run(created.leadId);

    // Retry resets failed → pending with immediate next attempt.
    const resetCount = await delivery2.retryFailedJobs();
    expect(resetCount).toBe(1);

    const second = await delivery2.processDueJobs();
    expect(second).toBe(1);
    expect(sheets2.rows).toHaveLength(1); // no duplicate append

    const job2 = db.sqliteDb!
      .prepare("SELECT * FROM lead_delivery_jobs WHERE lead_id = ?")
      .get(created.leadId) as { delivery_status: string };
    expect(job2.delivery_status).toBe("success");

    delivery2.stop();
  });

  it("does not create duplicate rows when two workers process the same enquiry concurrently", async () => {
    const created = await db.createLead({
      fullName: "Arjun Reddy",
      mobile: "+919876543216",
      employmentType: "salaried",
      netMonthlyIncome: 80000,
      city: "Hyderabad",
      consentVersion: "v1.0",
      idempotencyKey: "dedup-3",
    });

    // Fire two overlapping delivery ticks for the same pending job.
    await Promise.all([
      delivery.processDueJobs(),
      delivery.processDueJobs(),
    ]);

    expect(sheets.rows).toHaveLength(1);
    expect(sheets.rows[0].leadId).toBe(created.leadId);
  });

  it("delivers different enquiry IDs independently without treating them as duplicates", async () => {
    const a = await db.createLead({
      fullName: "Fatima Ali",
      mobile: "+919876543217",
      employmentType: "salaried",
      netMonthlyIncome: 75000,
      city: "Lucknow",
      consentVersion: "v1.0",
      idempotencyKey: "diff-a",
    });
    const b = await db.createLead({
      fullName: "Karan Joshi",
      mobile: "+919876543218",
      employmentType: "self_employed",
      netMonthlyIncome: 120000,
      city: "Indore",
      consentVersion: "v1.0",
      idempotencyKey: "diff-b",
    });

    const count = await delivery.processDueJobs();
    expect(count).toBe(2);
    expect(sheets.rows).toHaveLength(2);

    const ids = sheets.rows.map((r) => r.leadId).sort();
    expect(ids).toEqual([a.leadId, b.leadId].sort());
  });

  it("does not append a duplicate row when the mobile number already exists in the spreadsheet", async () => {
    sheets.rows.push({
      leadId: "PL-EXISTING123",
      submissionDate: "2026-12-16T10:00:00Z",
      fullName: "Aniruddha Magar",
      mobile: "918208331164", // Google Sheets strips '+' under USER_ENTERED
      employmentType: "salaried",
      monthlyIncome: 45000,
      city: "Pune",
      consent: true,
      consentVersion: "v1.0",
      leadStatus: "pending",
      verificationMethod: "turnstile_captcha",
    });

    const created = await db.createLead({
      fullName: "Aniruddha Magar",
      mobile: "+918208331164",
      employmentType: "salaried",
      netMonthlyIncome: 45000,
      city: "Pune",
      consentVersion: "v1.0",
      idempotencyKey: "dup-mobile-sheet-1",
    });

    const count = await delivery.processDueJobs();
    expect(count).toBe(1);
    expect(sheets.rows).toHaveLength(1);
    expect(sheets.rows[0].leadId).toBe("PL-EXISTING123");

    const job = db.sqliteDb!
      .prepare("SELECT delivery_status FROM lead_delivery_jobs WHERE lead_id = ?")
      .get(created.leadId) as { delivery_status: string };
    expect(job.delivery_status).toBe("success");
  });
});
