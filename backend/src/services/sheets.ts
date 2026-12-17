/**
 * Google Sheets delivery adapter.
 *
 * Uses the official Google Sheets API (googleapis) with a service account JWT
 * client. The spreadsheet is private and shared with the service account as
 * Editor. Credentials come from backend-only environment variables and are
 * never exposed to the browser.
 *
 * Columns written to the sheet (no CAPTCHA tokens, confirmation tokens,
 * credentials, passwords, or OTP codes):
 *   1. Date Submitted
 *   2. Enquiry ID
 *   3. Full Name
 *   4. Mobile
 *   5. Employment Type
 *   6. Monthly Income
 *   7. City
 *   8. Consent
 *   9. Enquiry Status
 */

import { google, sheets_v4 } from "googleapis";

export interface LeadDeliveryRow {
  leadId: string;
  submissionDate: string;
  fullName: string;
  mobile: string;
  employmentType: string;
  monthlyIncome: number;
  city: string;
  consent: boolean;
  consentVersion: string;
  leadStatus: string;
  verificationMethod: string;
}

/** Contract for appending a single lead row to the spreadsheet. */
export interface SheetsAdapter {
  appendLeadRow(row: LeadDeliveryRow): Promise<void>;
  enquiryIdExists(leadId: string): Promise<boolean>;
  mobileExists?(mobile: string): Promise<boolean>;
}

/** Sheet column headers (9 columns, in order). */
export const SHEET_HEADERS: readonly string[] = [
  "Date Submitted",
  "Enquiry ID",
  "Full Name",
  "Mobile",
  "Employment Type",
  "Monthly Income",
  "City",
  "Consent",
  "Enquiry Status",
];

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

/**
 * Build an authenticated Google Sheets client from service-account env vars.
 * Returns null when credentials are not configured (mock/test mode).
 */
function buildSheetsClient(env: {
  spreadsheetId: string;
  sheetName: string;
  serviceAccountEmail?: string;
  privateKey?: string;
}): { client: sheets_v4.Sheets; spreadsheetId: string; sheetName: string } | null {
  if (!env.serviceAccountEmail || !env.privateKey) {
    return null;
  }
  const auth = new google.auth.JWT({
    email: env.serviceAccountEmail,
    key: env.privateKey,
    scopes: SCOPES,
  });
  const client = google.sheets({ version: "v4", auth });
  return { client, spreadsheetId: env.spreadsheetId, sheetName: env.sheetName };
}

/**
 * Real Google Sheets adapter. Appends one row per unique lead.
 */
export class GoogleSheetsAdapter implements SheetsAdapter {
  private readonly client: sheets_v4.Sheets;
  private readonly spreadsheetId: string;
  private readonly sheetName: string;

  constructor(
    env: {
      spreadsheetId: string;
      sheetName: string;
      serviceAccountEmail: string;
      privateKey: string;
    },
    client?: sheets_v4.Sheets
  ) {
    const built = buildSheetsClient({
      spreadsheetId: env.spreadsheetId,
      sheetName: env.sheetName,
      serviceAccountEmail: env.serviceAccountEmail,
      privateKey: env.privateKey,
    });
    if (!built) {
      throw new Error("Google Sheets credentials are not fully configured");
    }
    this.client = client ?? built.client;
    this.spreadsheetId = built.spreadsheetId;
    this.sheetName = built.sheetName;
  }

  async appendLeadRow(row: LeadDeliveryRow): Promise<void> {
    await this.ensureHeaders();
    const values = [
      row.submissionDate,
      row.leadId,
      row.fullName,
      row.mobile,
      row.employmentType,
      row.monthlyIncome,
      row.city,
      row.consent ? "Yes" : "No",
      row.leadStatus,
    ];
    await this.client.spreadsheets.values.append({
      spreadsheetId: this.spreadsheetId,
      range: `${this.sheetName}!A:I`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [values] },
    });
  }

  /**
   * Returns true when the given enquiry ID already occupies a row in column B
   * (Enquiry ID). Used before appending so a retry never writes a second row
   * for the same lead.
   */
  public async enquiryIdExists(leadId: string): Promise<boolean> {
    const res = await this.client.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId,
      range: `${this.sheetName}!B:B`,
    });
    const values = res.data.values ?? [];
    return values.some((row) => Array.isArray(row) && row[0] === leadId);
  }

  /**
   * Returns true when the given mobile number already occupies a row in
   * column D (Mobile), normalizing digits so "+919876543210" matches "919876543210".
   */
  public async mobileExists(mobile: string): Promise<boolean> {
    const targetDigits = mobile.replace(/\D/g, "");
    if (!targetDigits) return false;
    const res = await this.client.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId,
      range: `${this.sheetName}!D:D`,
    });
    const values = res.data.values ?? [];
    return values.some(
      (row) => Array.isArray(row) && String(row[0] ?? "").replace(/\D/g, "") === targetDigits
    );
  }

  public async ensureHeaders(): Promise<void> {
    // Read A1:I1 and compare against the expected headers. Never overwrite
    // existing headings or data — only create headers on a blank sheet.
    const res = await this.client.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId,
      range: `${this.sheetName}!A1:I1`,
    });
    const row = res.data.values?.[0];

    if (!row || row.every((cell) => cell === undefined || cell === "")) {
      // Completely blank sheet: create the expected headers.
      await this.client.spreadsheets.values.update({
        spreadsheetId: this.spreadsheetId,
        range: `${this.sheetName}!A1:I1`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [[...SHEET_HEADERS]] },
      });
      return;
    }

    const headersMatch =
      row.length === SHEET_HEADERS.length &&
      row.every((cell, i) => cell === SHEET_HEADERS[i]);

    if (headersMatch) {
      // Existing headers match exactly: leave them unchanged.
      return;
    }

    // Existing headers do not match: fail explicitly instead of overwriting.
    throw new Error(
      `Spreadsheet headers do not match expected schema. Found: [${row.join(
        ", "
      )}]. Expected: [${SHEET_HEADERS.join(", ")}]. Refusing to overwrite.`
    );
  }
}

/**
 * Mock adapter used when credentials are unavailable or in tests.
 * Records rows in memory so behaviour can be asserted without a real sheet.
 */
export class MockSheetsAdapter implements SheetsAdapter {
  public rows: LeadDeliveryRow[] = [];
  public shouldFail = false;
  public failAfterCalls: number | null = null;
  private callCount = 0;

  async appendLeadRow(row: LeadDeliveryRow): Promise<void> {
    if (this.shouldFail) {
      const err = new Error("Google Sheets API temporarily unavailable") as Error & { code?: number };
      err.code = 503;
      throw err;
    }
    this.callCount += 1;
    if (this.failAfterCalls !== null && this.callCount > this.failAfterCalls) {
      const err = new Error("Google Sheets API quota error") as Error & { code?: number; status?: number };
      err.code = 429;
      err.status = 429;
      throw err;
    }
    this.rows.push({ ...row });
  }

  async enquiryIdExists(leadId: string): Promise<boolean> {
    return this.rows.some((row) => row.leadId === leadId);
  }

  async mobileExists(mobile: string): Promise<boolean> {
    const targetDigits = mobile.replace(/\D/g, "");
    return this.rows.some((row) => row.mobile.replace(/\D/g, "") === targetDigits);
  }
}
