# Roadmap: Personal Loan Lead Generation Landing Page

**Milestone:** v1.0 — Full-Stack Lead Generation MVP
**Target:** Production-ready React + Express + TypeScript application matching [PRD_Personal_Loan_Landing_Page.md](file:///c:/Users/aniruddha/OneDrive/Desktop/PersonalLoadnLP/PRD_Personal_Loan_Landing_Page.md)

## Overview

- [ ] **Phase 1: Project Scaffolding, Shared Validation & Config Architecture** - Monorepo setup, centralized client config, and shared Section 7 validation/formatting
- [ ] **Phase 2: Backend API, Database & Provider Adapters** - Relational schema, OTP & Lead REST APIs, idempotency, rate limiting, and provider adapters
- [ ] **Phase 3: Landing Page UI, Eligibility Form & OTP Flow** - Mobile-first React landing page, all informational sections, and full OTP-verified enquiry form
- [ ] **Phase 4: Thank You Page, Contact Actions & Conversion Tracking** - Dedicated `/thank-you` route, token lookup, WhatsApp/Call actions, and single-fire conversion tracking
- [ ] **Phase 5: Security Hardening, Performance, Accessibility & E2E Verification** - Security headers, WCAG 2.1 AA audit, bundle optimization, and full Playwright E2E suite

---

## Phase Details

### Phase 1: Project Scaffolding, Shared Validation & Config Architecture
**Goal:** Establish the full-stack monorepo (`frontend/`, `backend/`, `shared/`), centralized client configuration for pending business values, and shared validation/formatting rules used identically by client and server.
**Depends on:** Nothing (first phase)
**Requirements:** `ARCH-01`, `ARCH-02`, `ARCH-03`
**Plans:** 3 plans
Plans:
- [ ] `01-01-PLAN.md` — Monorepo scaffolding (`shared/`, `backend/`, `frontend/`), tracer slice, ESLint (`jsx-a11y`), Tailwind CSS, and Vitest
- [ ] `01-02-PLAN.md` — Centralized client configuration (`ClientConfig`) and environment hydration (`ARCH-02`)
- [ ] `01-03-PLAN.md` — Shared PRD Section 7 validation & Indian formatting module with Vitest suite (`ARCH-03`)
**Success Criteria** (what must be TRUE):
  1. `frontend/` (React 18 + TS + Vite + React Router) and `backend/` (Node.js + Express + TS) build, lint, and run cleanly in dev mode.
  2. All client-pending values (phone, WhatsApp, callback wording, working hours, policy versions, consent text, disclaimers) live in one centralized config/env module with zero `[VERIFY]` placeholders.
  3. Shared validation module validates Full Name, +91 Mobile, 6-digit OTP, Employment Type, Net Monthly Income (with Indian digit grouping `1,25,000`), City, and Consent, passing unit tests.

### Phase 2: Backend API, Database & Provider Adapters
**Goal:** Build the stateless REST API (`API-001` to `API-004`), relational database persistence, hashed single-use OTP lifecycle, idempotency deduplication, and provider-agnostic OTP and Lead Delivery adapters.
**Depends on:** Phase 1
**Requirements:** `API-01`, `API-02`, `API-03`, `API-04`, `DATA-01`, `DATA-02`
**Success Criteria** (what must be TRUE):
  1. `POST /api/v1/otp/send` and `POST /api/v1/otp/verify` enforce rate limits, cooldowns, 5-minute expiry, max 5 attempts, and hashed single-use OTPs, returning a mobile-bound `verificationToken`.
  2. `POST /api/v1/leads` validates `Idempotency-Key`, `verificationToken`, and all fields server-side; atomically persists `leads`, `consent_records`, `lead_attribution`, and `lead_status_history`; triggers async lead delivery; and replays identical results on duplicate keys.
  3. `GET /api/v1/leads/confirmation` returns `{ firstName, transactionId }` only for valid, non-expired confirmation tokens (never exposing PII in URLs).
  4. API contract tests pass for happy paths, rate limits, expired/wrong OTPs, invalid tokens, and idempotent retries.

### Phase 3: Landing Page UI, Eligibility Form & OTP Flow
**Goal:** Implement the responsive, mobile-first React landing page (`/`, `/privacy-policy`, `/terms`) with all PRD sections and the complete OTP-verified Eligibility Enquiry Form.
**Depends on:** Phase 2
**Requirements:** `LAND-01`, `LAND-02`, `LAND-03`, `LAND-04`, `LAND-05`, `FORM-01`, `FORM-02`, `FORM-03`, `FORM-04`, `FORM-05`, `FORM-06`, `FORM-07`
**Success Criteria** (what must be TRUE):
  1. Desktop first viewport shows Hero headline, 3 promo points, rate/disbursal disclaimer, and the full Eligibility Enquiry Form side by side; mobile stacks cleanly with a sticky scroll-to-form CTA.
  2. Benefits, 5-step How It Works, 7-row Eligibility Criteria table, and Salaried Documents Checklist match PRD copy and disclaimers with zero auto-qualification logic.
  3. Form handles all OTP states (`idle`, `sending`, `sent` + countdown, `verifying`, `verified`, `failed`, `expired`, `blocked`), resets verification if mobile is edited, formats income in Indian grouping, provides city autocomplete + free-text fallback, and blocks duplicate submissions on rapid clicks.
  4. Component & validation tests pass in Vitest + React Testing Library.

### Phase 4: Thank You Page, Contact Actions & Conversion Tracking
**Goal:** Implement the dedicated `/thank-you` route, server-side confirmation lookup, WhatsApp/Call Us actions, and the analytics/conversion tracking layer with strict single-fire deduplication.
**Depends on:** Phase 3
**Requirements:** `THNK-01`, `THNK-02`, `THNK-03`, `TRK-01`, `TRK-02`
**Success Criteria** (what must be TRUE):
  1. `/thank-you` resolves on direct load and refresh, fetching `{ firstName, transactionId }` via `API-004` and displaying `"Thank You, [First name]! We've Received Your Request."` without PII in the URL.
  2. Visiting `/thank-you` without a valid token shows a neutral generic confirmation with a link back to `/` and fires zero conversion events.
  3. "Chat on WhatsApp" (`wa.me` with prefilled message) and "Call Us" (`tel:` + visible copyable number on desktop) work across mobile and desktop.
  4. Analytics dispatcher fires `AN-01`–`AN-12` with zero PII, and the `/thank-you` conversion event fires exactly once per accepted lead (guarded against refresh/revisit).

### Phase 5: Security Hardening, Performance, Accessibility & E2E Verification
**Goal:** Harden security headers and sanitization, verify WCAG 2.1 AA accessibility, optimize bundle size & Core Web Vitals, and run full end-to-end Playwright verification across desktop and mobile.
**Depends on:** Phase 4
**Requirements:** `SEC-01`, `A11Y-01`, `PERF-01`, `QA-01`
**Success Criteria** (what must be TRUE):
  1. Backend serves strict CORS, CSP, HSTS, X-Content-Type-Options, and frame-protection headers; structured logs contain request IDs and zero OTPs/PII.
  2. `eslint-plugin-jsx-a11y` passes with zero errors; keyboard navigation, focus-on-first-error, ARIA live regions, 44×44 px touch targets, `noscript`, and ErrorBoundary fallbacks are verified.
  3. Production frontend bundle is code-split by route, lazy-loads below-fold sections, and stays within the `<= 1 MB` page-weight target.
  4. Playwright E2E suite passes all critical journeys (happy path, wrong/expired OTP, 5x rapid-click idempotency, Thank You refresh deduplication, direct `/thank-you` without token, mobile 320px/375px viewport).

---

## Progress

| Phase | Plans Complete | Status | Completed |
|---|---|---|---|
| 1. Project Scaffolding, Shared Validation & Config Architecture | 0/3 | Planned | - |
| 2. Backend API, Database & Provider Adapters | 0/0 | Not started | - |
| 3. Landing Page UI, Eligibility Form & OTP Flow | 0/0 | Not started | - |
| 4. Thank You Page, Contact Actions & Conversion Tracking | 0/0 | Not started | - |
| 5. Security Hardening, Performance, Accessibility & E2E Verification | 0/0 | Not started | - |
