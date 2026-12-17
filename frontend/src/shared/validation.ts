/**
 * Shared validation & formatting (ARCH-03 / FE-003).
 *
 * Re-exports the canonical `@pl/shared` validation rules so the frontend and
 * backend enforce identical rules. SMS OTP has been removed entirely — there
 * is no `otpSchema` here.
 */

import { z } from "zod";
import {
  citySchema,
  formatIndianRupees,
  fullNameSchema,
  mobileSchema,
  netMonthlyIncomeSchema,
  parseIndianRupees,
} from "@pl/shared";

export {
  fullNameSchema,
  deriveFirstName,
  mobileSchema,
  normalizeIndianMobile,
  employmentTypeSchema,
  netMonthlyIncomeSchema,
  INCOME_MIN,
  INCOME_MAX,
  formatIndianRupees,
  parseIndianRupees,
  citySchema,
  INDIAN_CITIES,
  filterIndianCities,
  consentSchema,
  leadSubmissionSchema,
  type LeadSubmissionInput,
} from "@pl/shared";

export const loanFormSchema = z.object({
  fullName: fullNameSchema,
  mobile: mobileSchema,
  employmentType: z.enum(["salaried", "self-employed"], {
    message: "Please select your employment type.",
  }),
  netMonthlyIncome: netMonthlyIncomeSchema,
  city: citySchema,
  consent: z.boolean().refine((v) => v === true, {
    message: "Please accept the consent to continue.",
  }),
});

export type LoanFormValues = z.infer<typeof loanFormSchema>;

export function formatCurrency(value: number): string {
  return `₹${formatIndianRupees(value)}`;
}

export function formatIndianDigits(value: number): string {
  return formatIndianRupees(value);
}

export function parseIndianDigits(value: string): number | null {
  return parseIndianRupees(value);
}

export function maskMobile(mobile: string): string {
  const match = mobile.match(/^(\+91)(\d{5})(\d{5})$/);
  if (!match) return mobile;
  return `${match[1]} ${match[2]}*****`;
}
