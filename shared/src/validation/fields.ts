/**
 * Shared validation & Indian formatting module (ARCH-03 / FE-003).
 *
 * Single source of truth for validation rules shared by the React frontend
 * and the Express backend. Ported from the existing frontend rules and
 * deliberately excludes SMS OTP (removed per client decision).
 *
 * Rules covered (PRD Section 7):
 *   Full Name        — required, 2–80 chars, no markup, first-name derivation
 *   +91 Mobile       — 10 digits starting 6–9, normalized to +91XXXXXXXXXX
 *   Employment Type  — 'salaried' | 'self_employed', no default
 *   Net Monthly Income — positive integer rupees, Indian digit grouping
 *   City             — required, no markup
 *   Consent          — literal true required
 */

import { z } from "zod";

// ---------------------------------------------------------------------------
// Full name
// ---------------------------------------------------------------------------

const NAME_RE = /^[\p{L}\p{M}\s'.-]+$/u;

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, { message: "Please enter your full name." })
  .max(80, { message: "Full name is too long." })
  .regex(NAME_RE, {
    message: "Full name must contain only letters, spaces, apostrophes, hyphens, and full stops.",
  })
  .refine((v) => !/^\d+$/.test(v), {
    message: "Please enter a valid full name.",
  })
  .refine((v) => !/(.)\1{2,}/.test(v), {
    message: "Please enter a valid full name.",
  });

/**
 * Derive a title-cased first name for display.
 * e.g. "  anita rao " -> "Anita"
 */
export function deriveFirstName(fullName: string): string {
  const token = fullName.trim().split(/\s+/)[0];
  if (!token) return "";
  return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
}

// ---------------------------------------------------------------------------
// Mobile (+91 Indian)
// ---------------------------------------------------------------------------

/**
 * Normalize a raw Indian mobile input to E.164 (+91XXXXXXXXXX).
 * Strips spaces, hyphens, and a leading "+91" or "0".
 * Returns null when the input is not a valid 10-digit mobile starting 6–9.
 */
export function normalizeIndianMobile(raw: string): string | null {
  const digits = String(raw).replace(/\D/g, "").replace(/^0+/, "");
  // strip a leading 91 country code if present without +
  const stripped = digits.startsWith("91") && digits.length === 12 ? digits.slice(2) : digits;
  if (/^[6-9]\d{9}$/.test(stripped)) {
    return `+91${stripped}`;
  }
  return null;
}

export const mobileSchema = z
  .string()
  .regex(/^\+91[6-9]\d{9}$/, {
    message: "Enter a valid 10-digit Indian mobile number.",
  });

// ---------------------------------------------------------------------------
// Employment type
// ---------------------------------------------------------------------------

export const employmentTypeSchema = z.enum(["salaried", "self_employed"], {
  message: "Please select your employment type.",
});

// ---------------------------------------------------------------------------
// Net monthly income (integer rupees)
// ---------------------------------------------------------------------------

export const INCOME_MIN = 1;
export const INCOME_MAX = 99_999_999; // up to 9 digits

/**
 * Format an integer number of rupees with Indian digit grouping.
 * e.g. 125000 -> "1,25,000" ; 10000000 -> "1,00,00,000"
 * Deterministic across Node and browsers.
 */
export function formatIndianRupees(value: number): string {
  const abs = Math.abs(Math.floor(value));
  const negative = value < 0;
  const str = String(abs);
  const lastThree = str.slice(-3);
  const rest = str.slice(0, -3);
  const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  const result = groupedRest ? `${groupedRest},${lastThree}` : lastThree;
  return negative ? `-${result}` : result;
}

/**
 * Parse an Indian-digit-grouped string into integer rupees.
 * e.g. "1,25,000" -> 125000 ; "50000" -> 50000 ; invalid -> null
 */
const STRICT_INT_RE = /^\d+(?:,\d+)*$/;

export function parseIndianRupees(value: string): number | null {
  const trimmed = String(value).trim();
  if (!STRICT_INT_RE.test(trimmed)) return null;
  const digits = trimmed.replace(/,/g, "");
  const n = Number(digits);
  return Number.isSafeInteger(n) ? n : null;
}

export const netMonthlyIncomeSchema = z
  .string()
  .refine((v) => {
    const n = parseIndianRupees(v);
    return n !== null && n >= INCOME_MIN && n <= INCOME_MAX;
  }, {
    message: "Enter an amount greater than ₹0.",
  });

// ---------------------------------------------------------------------------
// City
// ---------------------------------------------------------------------------

const CITY_RE = /^[\p{L}\p{M}\s.-]+$/u;

export const citySchema = z
  .string()
  .trim()
  .min(2, { message: "Please enter your city." })
  .max(60, { message: "City is too long." })
  .regex(CITY_RE, {
    message: "Please enter a valid city name.",
  });

export { INDIAN_CITIES, filterIndianCities } from "./cities.js";

// ---------------------------------------------------------------------------
// Consent
// ---------------------------------------------------------------------------

export const consentSchema = z.literal(true, {
  message: "Please accept the consent to continue.",
});

// ---------------------------------------------------------------------------
// Composite lead submission schema
// ---------------------------------------------------------------------------

export const leadSubmissionSchema = z.object({
  fullName: fullNameSchema,
  mobile: mobileSchema,
  employmentType: employmentTypeSchema,
  netMonthlyIncome: netMonthlyIncomeSchema,
  city: citySchema,
  consent: consentSchema,
  consentVersion: z.string().min(1, { message: "Consent version is required." }),
  turnstileToken: z.string().min(1, { message: "Turnstile verification is required." }),
  idempotencyKey: z.string().min(1, { message: "Idempotency key is required." }),
  // Optional approved attribution fields (UTM / click identifiers)
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  utmTerm: z.string().optional(),
  utmContent: z.string().optional(),
  clickId: z.string().optional(),
});

export type LeadSubmissionInput = z.infer<typeof leadSubmissionSchema>;
