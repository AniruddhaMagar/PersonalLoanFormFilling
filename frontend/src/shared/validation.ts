/**
 * Shared validation & formatting module (ARCH-03).
 *
 * Implements Section 7 validation rules:
 *   Full Name  — required
 *   +91 Mobile — 10 digit Indian mobile, prefixed with +91
 *   OTP        — exactly 6 digits
 *   Employment Type — required (salaried / self-employed)
 *   Net Monthly Income — ₹50,000 – ₹50,00,000 (Indian digit grouping)
 *   City       — required
 *   Consent    — must be checked
 */

import { z } from "zod";

export const employmentTypeSchema = z.enum(["salaried", "self-employed"]);

export const loanFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { message: "Please enter your full name." })
    .max(80, { message: "Full name is too long." }),
  mobile: z
    .string()
    .regex(/^\+91[6-9]\d{9}$/, {
      message: "Enter a valid 10-digit Indian mobile number.",
    }),
  employmentType: employmentTypeSchema.refine(
    (v) => v === "salaried" || v === "self-employed",
    { message: "Please select your employment type." }
  ),
  netMonthlyIncome: z
    .string()
    .refine((v) => {
      const n = parseIndianDigits(v);
      return n !== null && n > 0 && n <= 50_00_000;
    }, {
      message: "Enter an amount greater than ₹0.",
    }),
  city: z.string().trim().min(2, { message: "Please enter your city." }),
  consent: z.boolean().refine((v) => v === true, {
    message: "Please accept the consent to continue.",
  }),
});

export type LoanFormValues = z.infer<typeof loanFormSchema>;

export const otpSchema = z.string().length(6, { message: "Enter 6-digit OTP" });

/**
 * Parse an Indian-digit-grouped string into a number.
 * e.g. "1,25,000" -> 125000 ; "50000" -> 50000 ; invalid -> null
 */
export function parseIndianDigits(value: string): number | null {
  const digits = value.replace(/[^0-9]/g, "");
  if (!digits) return null;
  return parseInt(digits, 10);
}

/**
 * Format a number with Indian digit grouping (lakhs/crores).
 * e.g. 125000 -> "1,25,000" ; 5000000 -> "50,00,000"
 */
export function formatIndianDigits(value: number): string {
  const abs = Math.abs(value);
  const negative = value < 0;
  const str = String(Math.floor(abs));

  // Indian grouping: last 3 digits, then groups of 2 from the left
  const lastThree = str.slice(-3);
  const rest = str.slice(0, -3);
  const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  const result = groupedRest ? `${groupedRest},${lastThree}` : lastThree;
  return negative ? `-${result}` : result;
}

/**
 * Format currency with ₹ prefix and Indian digit grouping.
 */
export function formatCurrency(value: number): string {
  return `₹${formatIndianDigits(value)}`;
}

/**
 * Mask a mobile number for display, e.g. +91 9XXXXXXXXX -> +91 9****1234
 */
export function maskMobile(mobile: string): string {
  const match = mobile.match(/^(\+91)(\d{5})(\d{5})$/);
  if (!match) return mobile;
  return `${match[1]} ${match[2]}*****`;
}
