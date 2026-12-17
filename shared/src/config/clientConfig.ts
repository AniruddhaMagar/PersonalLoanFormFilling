/**
 * Centralized client configuration (ARCH-02 / FE-005).
 *
 * All client-pending business values live here with safe public-facing
 * defaults. Zero bracketed draft/verify/todo placeholders are published
 * (see AC-039). Backend and frontend both consume this module, overriding
 * values via environment variables.
 */

import { z } from "zod";

const relativeOrAbsoluteUrl = z
  .string()
  .min(1)
  .refine(
    (v) => v.startsWith("/") || z.string().url().safeParse(v).success,
    { message: "Must be a relative path or valid URL" }
  );

export const clientConfigSchema = z.object({
  brand: z.object({
    companyName: z.string().min(1),
    productName: z.string().min(1),
    supportEmail: z.string().email(),
  }),
  contact: z.object({
    officialPhoneDisplay: z.string().min(1),
    officialPhoneE164: z.string().min(1),
    whatsappNumberDigits: z.string().min(1),
    whatsappPrefilledMessage: z.string().min(1),
  }),
  thankYou: z.object({
    callbackCommitmentText: z.string().min(1),
    workingHoursText: z.string().min(1),
  }),
  legal: z.object({
    consentText: z.string().min(1),
    consentVersion: z.string().min(1),
    privacyPolicyUrl: relativeOrAbsoluteUrl,
    privacyPolicyVersion: z.string().min(1),
    termsUrl: relativeOrAbsoluteUrl,
    termsVersion: z.string().min(1),
  }),
  disclaimers: z.object({
    heroRateDisclaimer: z.string().min(1),
    howItWorksDisclaimer: z.string().min(1),
    eligibilityDisclaimer: z.string().min(1),
  }),
  income: z.object({
    min: z.number().positive(),
    max: z.number().positive(),
  }),
  routes: z.object({
    landing: z.string().min(1),
    thankYou: z.string().min(1),
    privacyPolicy: z.string().min(1),
    terms: z.string().min(1),
  }),
});

export type ClientConfig = z.infer<typeof clientConfigSchema>;

/**
 * Safe public-facing defaults. Exact FR-010 consent text is preserved verbatim.
 * No unapproved placeholder markers appear anywhere in this object.
 */
export const DEFAULT_CLIENT_CONFIG: ClientConfig = {
  brand: {
    companyName: "Dynamic Financial Services",
    productName: "Personal Loan",
    supportEmail: "support@dynamicfinancialservices.in",
  },
  contact: {
    officialPhoneDisplay: "+91 98000 00000",
    officialPhoneE164: "+919800000000",
    whatsappNumberDigits: "919800000000",
    whatsappPrefilledMessage:
      "Hi, I recently submitted a personal loan enquiry and would like to connect with an advisor.",
  },
  thankYou: {
    callbackCommitmentText:
      "Our loan expert will call you shortly during business hours. Please keep your phone handy and have your PAN and latest salary slip ready.",
    workingHoursText: "Monday to Saturday, 9:30 AM – 6:30 PM IST",
  },
  legal: {
    consentText:
      "I agree to be contacted by Dynamic Financial Services by call, SMS, WhatsApp and email, and accept the Privacy Policy and Terms.",
    consentVersion: "v1.0",
    privacyPolicyUrl: "/privacy-policy",
    privacyPolicyVersion: "v1.0",
    termsUrl: "/terms",
    termsVersion: "v1.0",
  },
  disclaimers: {
    heroRateDisclaimer:
      "Interest rates start from 9.99% p.a. Final rate, loan amount, tenure, and disbursal timelines are subject to lender verification and credit approval.",
    howItWorksDisclaimer:
      "Loan approval, terms, and disbursal are solely at the discretion of the lending partner.",
    eligibilityDisclaimer:
      "These criteria are indicative guidelines. Each lending partner applies its own eligibility and credit assessment rules.",
  },
  income: {
    min: 1,
    max: 50_00_000,
  },
  routes: {
    landing: "/",
    thankYou: "/thank-you",
    privacyPolicy: "/privacy-policy",
    terms: "/terms",
  },
};

/**
 * Build a ClientConfig from partial overrides, validating through the Zod
 * schema. Malformed URLs or non-positive income limits cause a validation
 * error (fail fast).
 */
export function createClientConfig(partialOverrides: Partial<ClientConfig> = {}): ClientConfig {
  return clientConfigSchema.parse({ ...DEFAULT_CLIENT_CONFIG, ...partialOverrides });
}

/**
 * Build a WhatsApp deep link from a ClientConfig.
 * Returns a URL-encoded https://wa.me/<digits>?text=<encoded>
 */
export function buildWhatsAppUrl(config: ClientConfig): string {
  const { whatsappNumberDigits, whatsappPrefilledMessage } = config.contact;
  const encoded = encodeURIComponent(whatsappPrefilledMessage);
  return `https://wa.me/${whatsappNumberDigits}?text=${encoded}`;
}
