
# Personal Loan Lead Generation Landing Page

## What This Is

A conversion-focused, full-stack Personal Loan Lead Generation web application for **Dynamic Financial Services**, built from [PRD_Personal_Loan_Landing_Page.md](file:///c:/Users/aniruddha/OneDrive/Desktop/PersonalLoadnLP/PRD_Personal_Loan_Landing_Page.md). It presents the personal loan offering (₹50,000 to ₹50 Lakh, starting from 9.99% p.a., no collateral/guarantor), captures a low-friction enquiry with Cloudflare Turnstile bot protection and explicit consent, persists the lead reliably in the database, delivers it asynchronously to a private Google Spreadsheet, and redirects to a dedicated Thank You URL for accurate conversion attribution and WhatsApp follow-up.

## Core Value

Convert paid-ad visitors into verified, consented, non-duplicate personal loan leads with zero lost submissions and accurate, single-fire conversion attribution on a dedicated Thank You URL.

## Architecture & Tech Stack

- **Frontend:** React 18 + TypeScript + Vite + React Router (`/` landing page, `/thank-you` confirmation page, `/privacy-policy`, `/terms`)
- **Backend:** Node.js + Express + TypeScript stateless REST API (`/api/v1/health`, `/api/v1/leads`, `/api/v1/leads/confirmation`)
- **Database:** SQLite (`node:sqlite`, PostgreSQL-ready relational schema: `leads`, `consent_records`, `lead_attribution`, `lead_status_history`, `lead_delivery_jobs`) — `verification_method = 'turnstile_captcha'` (SMS OTP removed)
- **Integrations:** Cloudflare Turnstile (Managed mode + server-side Siteverify) and official Google Sheets API (`googleapis`) with persistent delivery jobs & exponential backoff retries
- **Testing:** Vitest + React Testing Library (unit/component/API contract) and Playwright (end-to-end user journeys)

## Requirements

### Validated (Confirmed from Client PRD)

- Hero section with approved headline, supporting copy, three promo points, and adjacent form on desktop (`FR-001`)
- Loan benefits & promotional content with rate/disbursal disclaimers (`FR-002`)
- Eligibility enquiry form with 6 required inputs: Full Name, +91 Indian Mobile (10 digits starting 6–9), Employment Type (Salaried / Self-employed large buttons), Net Monthly Income (₹), City, and explicit Consent checkbox (`FR-003`–`FR-010`) + Cloudflare Turnstile bot protection (SMS OTP retired due to ongoing SMS costs)
- "Check Now" CTA with loading state and duplicate-click protection (`FR-011`, Section 7.3)
- Five-step "How It Works" section with lender-controlled approval/disbursal disclaimers (`FR-012`)
- Personal Loan Eligibility Criteria table (7 rows) with informational disclaimer (`FR-013`)
- Categorized "Documents Required" checklist explicitly labelled for salaried applicants (`FR-014`)
- Dedicated `/thank-you` URL with dynamic first-name greeting, callback next steps, and neutral fallback if accessed without a valid token (`FR-015`)
- "Chat on WhatsApp" and "Call Us" actions with desktop copyable number fallback (`FR-016`)
- Single-fire conversion tracking on `/thank-you` keyed by `leadId` transaction ID, with no PII in URLs or ad events (`FR-017`)

### Active (v1.0 Engineering Scope)

- [ ] Monorepo scaffolding (`frontend/` + `backend/`), centralized client configuration (`FE-005`, `NFR-008`), and shared Section 7 validation module (`FE-003`)
- [ ] REST API (`API-001` to `API-004`) with hashed single-use OTPs, rate limiting, idempotency keys, and signed verification/confirmation tokens
- [ ] Relational database persistence with consent audit trail, attribution capture, and status history
- [ ] Provider-agnostic OTP and async Lead Delivery adapters (working dev/mock implementations ready for live credentials)
- [ ] Mobile-first, WCAG 2.1 AA responsive React UI with full OTP state machine, Indian rupee formatting, city autocomplete + free-text fallback, and offline/error/noscript fallbacks
- [ ] Analytics/tag-manager event layer and single-fire conversion deduplication on `/thank-you`
- [ ] Automated unit, API contract, accessibility, and Playwright E2E test suites

### Out of Scope (v1.0 / Deferred)

- Loan origination, underwriting, credit-bureau pull, or automated eligibility scoring (`FR-013`)
- Document upload (PAN, salary slips, KYC) on this site (`SEC-009`)
- Admin lead management dashboard / `API-005` (`TR-008`, pending client approval)
- Self-employed eligibility criteria & document checklist (`FR-013`/`FR-014`, pending client content)
- Live production SMS/DLT vendor credentials, live CRM webhook URLs, and ad-account IDs (handled via config/env & adapters until client supplies them)

## Constraints & Pending Client Decisions

All `[PENDING]` items from PRD Section 19.2 (disclaimers, callback commitment window & working hours, official WhatsApp/phone numbers, brand colors/logo, Privacy Policy/Terms URLs, OTP limits, duplicate window policy, serviceable cities) must be isolated in centralized configuration/environment files (`FE-005`, `NFR-008`) with safe defaults and **no unapproved placeholders** (such as `[VERIFY: 15 minutes]`) exposed in public UI.

## Key Decisions

| Decision | Rationale | Outcome |
|---|---|---|
| Full-stack React + Express + TypeScript | Matches confirmed React frontend (`TR-001`) and recommended stateless REST API (`TR-003`) | — Pending |
| Provider-agnostic OTP & Lead Delivery adapters | Allows full E2E testing and dev/staging without blocking on pending vendor/CRM credentials (`TR-006`, `TR-007`) | — Pending |
| Token-based Thank You lookup (`API-004`) | Prevents PII exposure in URLs/referrers while supporting dynamic first-name greeting (`FR-015`, `NFR-007`) | — Pending |

---
*Last updated: 2026-12-15 after project initialization*
