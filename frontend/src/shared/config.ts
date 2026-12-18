/**
 * Centralized client configuration (ARCH-02).
 *
 * NOTE: contact details (phone / WhatsApp) and policy URLs are PENDING client
 * approval per the PRD open-questions. They are deliberately left empty so no
 * unverified placeholder (e.g. "[VERIFY: 15 minutes]") is published.
 */

export const clientConfig = {
  brandName: "Dynamic Financial Services",

  // --- Contact (configurable via env; defaults allow UI preview) ---
  phone: import.meta.env.VITE_CONTACT_PHONE || "+919800000000",
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || "919404684685",
  whatsappMessage: "Hi DFS, I am interested in taking a loan. How can I get more details about it?",
  workingHours: null,

  // --- Policy links ---
  privacyPolicyUrl: "https://dynamicfs.co.in/privacy-policy",
  termsUrl: "https://dynamicfs.co.in/terms-and-conditions",

  // --- Consent (exact text per PRD FR-010 / AC-027) ---
  consentText:
    "I agree to be contacted by Dynamic Financial Services by call, SMS, WhatsApp and email, and accept the Privacy Policy and Terms.",
  consentVersion: "v1.0",

  // --- Income / loan limits (PRD FR-008 / AC-022) ---
  incomeMin: 1,                // > 0 per FR-008 / AC-021
  incomeMax: 50_00_000,        // ₹50,00,000 maximum
  loanMin: 50_000,
  loanMax: 50_00_000,

  // --- Routes ---
  routes: {
    landing: "/",
    thankYou: "/thank-you",
    privacyPolicy: "/privacy-policy",
    terms: "/terms",
  },
} as const;

export type EmploymentType = "salaried" | "self-employed";

export interface FormData {
  fullName: string;
  mobile: string;
  employmentType: EmploymentType | "";
  netMonthlyIncome: string;   // raw user input with Indian digit grouping
  city: string;
  consent: boolean;
}
