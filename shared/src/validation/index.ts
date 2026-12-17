export {
  // Full name
  fullNameSchema,
  deriveFirstName,
  // Mobile
  mobileSchema,
  normalizeIndianMobile,
  // Employment type
  employmentTypeSchema,
  // Income
  netMonthlyIncomeSchema,
  INCOME_MIN,
  INCOME_MAX,
  formatIndianRupees,
  parseIndianRupees,
  // City
  citySchema,
  INDIAN_CITIES,
  filterIndianCities,
  // Consent
  consentSchema,
  // Composite lead submission
  leadSubmissionSchema,
  type LeadSubmissionInput,
} from "./fields.js";
