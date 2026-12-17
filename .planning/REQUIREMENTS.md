# Requirements: Personal Loan Lead Generation Landing Page

**Defined:** 2026-12-15
**Source:** [PRD_Personal_Loan_Landing_Page.md](file:///c:/Users/aniruddha/OneDrive/Desktop/PersonalLoadnLP/PRD_Personal_Loan_Landing_Page.md)
**Core Value:** Convert paid-ad visitors into verified, consented, non-duplicate personal loan leads with zero lost submissions and accurate, single-fire conversion attribution on a dedicated Thank You URL.

## v1 Requirements

### Architecture, Config & Shared Validation

- [x] **ARCH-01**: Monorepo structure with `frontend/` (React 18, TypeScript, Vite, React Router), `backend/` (Node.js, Express, TypeScript), and `shared/` (`@pl/shared`)
- [x] **ARCH-02**: Centralized client configuration (`FE-005`, `NFR-008`) isolating all pending/client-supplied values with safe defaults and zero `[VERIFY]` placeholders
- [x] **ARCH-03**: Shared validation & Indian formatting module (`FE-003`, Section 7) enforcing identical rules client- and server-side for Full Name, +91 Mobile, Employment Type, Net Monthly Income (₹ Indian digit grouping), City, and Consent (SMS OTP retired)

### Backend API & Database

- [~] **API-01**: *(Retired)* `POST /api/v1/otp/send` — removed per client decision to eliminate SMS costs
- [~] **API-02**: *(Retired)* `POST /api/v1/otp/verify` — replaced by Cloudflare Turnstile Siteverify
- [x] **API-03**: `POST /api/v1/leads` requires `Idempotency-Key` header, verifies `turnstileToken` via Cloudflare Siteverify, re-validates all fields server-side, enforces rate limiting and duplicate-mobile protection, persists lead + consent + attribution + status history + delivery job atomically, and returns `leadId`, `confirmationToken`, and `redirectUrl: "/thank-you"`
- [x] **API-04**: `GET /api/v1/leads/confirmation` accepts `X-Confirmation-Token` header (never URL query string) and returns only `{ firstName, transactionId }` or `401`
- [x] **DATA-01**: Relational database schema (`leads`, `consent_records`, `lead_attribution`, `lead_status_history`, `lead_delivery_jobs`) with `verification_method = 'turnstile_captcha'` (never `mobile_verified = true`), hashed confirmation tokens, and unique `idempotency_key` index
- [x] **DATA-02**: Official Google Sheets API adapter (`googleapis`) + persistent `lead_delivery_jobs` worker with exponential backoff, quota handling, duplicate-row prevention, and restart recovery (plus `MockSheetsAdapter` for tests)

### Landing Page & Enquiry Form

- [ ] **LAND-01**: Hero section (`FR-001`) with exact approved headline, supporting copy, 3 promo points (₹50,000–₹50 Lakh, from 9.99% p.a., 24–48 hrs disbursal), adjacent disclaimer (`AC-002`), and form visible in first desktop viewport (`AC-001`)
- [ ] **LAND-02**: Loan Benefits section (`FR-002`) matching Section 4 parameters with "starting from"/"as little as" wording and no implied guaranteed approval (`AC-003`, `AC-004`)
- [ ] **LAND-03**: Five-step "How It Works" section (`FR-012`) in sequential order with lender-controlled approval/disbursal disclaimer (`AC-032`, `AC-033`)
- [ ] **LAND-04**: Personal Loan Eligibility Criteria table (`FR-013`) with all 7 rows, adjacent informational disclaimer, and zero auto-qualification/rejection logic (`AC-034`, `AC-035`)
- [ ] **LAND-05**: Documents Required checklist (`FR-014`) with 4 categories, PAN marked mandatory, explicitly labelled "For salaried applicants" (`AC-036`, `AC-037`)
- [ ] **FORM-01**: Full Name field (`FR-004`) with 2–80 char validation, XSS/markup rejection, and first-name derivation (`AC-007`, `AC-008`)
- [ ] **FORM-02**: Mobile (+91 fixed) + OTP Verification UI (`FR-005`, `FR-006`) with all states (`idle`, `sending`, `sent` + countdown, `verifying`, `verified`, `failed`, `expired`, `blocked`), editing number resets verified state (`AC-011`), `one-time-code` autofill
- [ ] **FORM-03**: Employment Type (`FR-007`) two large tappable buttons (`>= 44px` height, ARIA radio group, no default selection) for `salaried` / `self_employed` (`AC-018`–`AC-020`)
- [ ] **FORM-04**: Net Monthly Income (`FR-008`) with Indian digit grouping (`1,25,000`) display and integer rupee submission (`AC-021`, `AC-022`)
- [ ] **FORM-05**: City input (`FR-009`) with curated Indian cities autocomplete and free-text fallback (`AC-023`, `AC-024`)
- [ ] **FORM-06**: Consent checkbox (`FR-010`) unchecked by default with exact client wording and non-destructive Privacy Policy / Terms links (`AC-025`–`AC-027`)
- [ ] **FORM-07**: "Check Now" CTA (`FR-011`, Section 7.3) with inline blur validation, focus on first error, loading state ("Checking…"), single-submission idempotency on rapid clicks (`AC-028`–`AC-031`), and offline/network error banners preserving entered data

### Thank You Page, Contact Actions & Tracking

- [ ] **THNK-01**: Dedicated `/thank-you` route (`TR-002`, `FR-015`) resolving on direct load and browser refresh, fetching `{ firstName, transactionId }` via `API-004` without PII in URL (`AC-038`)
- [ ] **THNK-02**: Neutral generic confirmation fallback with link back to `/` when visited without a valid token (`AC-040`)
- [ ] **THNK-03**: "Chat on WhatsApp" (`wa.me` with prefilled message) and "Call Us" (`tel:` + visible copyable number on desktop) actions (`FR-016`, `AC-041`–`AC-043`)
- [ ] **TRK-01**: Analytics/tag-manager event dispatcher (`AN-01`–`AN-12`) with route-change `page_view` and zero PII in event payloads (`FE-007`, `NFR-007`)
- [ ] **TRK-02**: Single-fire conversion event on `/thank-you` keyed by `transactionId` (`leadId`), guarded by `sessionStorage`/server flag so refreshes/revisits or failed flows never re-fire (`FR-017`, `AC-044`–`AC-046`)

### Security, Accessibility, Performance & QA

- [ ] **SEC-01**: Security middleware (`SEC-001`–`SEC-005`): strict CORS, security headers (CSP, HSTS, X-Content-Type-Options, X-Frame-Options), input sanitization, parameterized queries, structured request-ID logging with zero OTP/PII leaks (`NFR-013`)
- [ ] **A11Y-01**: WCAG 2.1 AA compliance (`FE-009`, `NFR-009`): `eslint-plugin-jsx-a11y`, semantic HTML, keyboard navigation, ARIA live regions for OTP/errors, 44×44 px touch targets, `noscript` and React ErrorBoundary contact fallbacks (`FE-011`)
- [ ] **PERF-01**: Route-based code splitting, lazy-loaded below-fold sections, production bundle within `<= 1 MB` target (`FE-008`, `NFR-001`), responsive 320 px to desktop (`NFR-011`)
- [ ] **QA-01**: Automated test suite (`FE-010`, Section 17): Vitest unit/component & API contract tests + Playwright E2E suite covering happy path, OTP edge cases, 5x rapid click idempotency, Thank You refresh deduplication, and mobile viewport

## v2 Requirements (Deferred / Pending Client Decisions)

- **ADMIN-01**: Protected Lead Management / Export API (`API-005`) and Admin Dashboard (`TR-008`, `OQ-08`)
- **CONT-01**: Self-employed eligibility criteria and document checklist (`FR-013`, `FR-014`, `OQ-03`, `OQ-04`)
- **INTG-01**: Live DLT-registered SMS vendor credentials & live CRM webhook/API destination (`OQ-06`, `OQ-07`)
- **INTG-02**: Cookie consent banner & live Google Ads / Meta Pixel / GA4 container IDs (`OQ-11`, `OQ-12`)

## Traceability

| Requirement | Phase | Status |
|---|---|---|
| ARCH-01, ARCH-02, ARCH-03 | Phase 1 | Pending |
| API-01, API-02, API-03, API-04, DATA-01, DATA-02 | Phase 2 | Pending |
| LAND-01, LAND-02, LAND-03, LAND-04, LAND-05 | Phase 3 | Pending |
| FORM-01, FORM-02, FORM-03, FORM-04, FORM-05, FORM-06, FORM-07 | Phase 3 | Pending |
| THNK-01, THNK-02, THNK-03, TRK-01, TRK-02 | Phase 4 | Pending |
| SEC-01, A11Y-01, PERF-01, QA-01 | Phase 5 | Pending |

**Coverage:**
- v1 requirements: 28 total
- Mapped to phases: 28
- Unmapped: 0 ✓
