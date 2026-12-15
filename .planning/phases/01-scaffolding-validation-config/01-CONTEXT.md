# Phase 1: Project Scaffolding, Shared Validation & Config Architecture — Context

**Gathered:** 2026-12-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish the full-stack monorepo (`frontend/`, `backend/`, `shared/`), centralized client configuration for all `[PENDING]` business values (`FE-005`, `NFR-008`), and the shared Section 7 validation & Indian formatting module (`FE-003`) reused identically by the React frontend and Express backend.

</domain>

<decisions>
## Implementation Decisions

### Monorepo & Tooling
- **Package manager & layout:** `npm` workspaces with `frontend/`, `backend/`, and `shared/` packages (`ARCH-01`).
- **TypeScript & Linting:** Shared `tsconfig.base.json`, strict TypeScript across all workspaces, ESLint with `eslint-plugin-jsx-a11y` enabled from Phase 1 (`FE-009`).
- **Testing:** Vitest configured at workspace/package level for fast unit tests in `shared/`, `backend/`, and `frontend/`.

### Styling Foundation
- **CSS Framework:** Tailwind CSS (utility-first, mobile-first, purged production bundle) to keep initial page weight well within the `<= 1 MB` `NFR-001` target (`TR-001`).

### Shared Validation & Formatting (`shared/`)
- **Validation library:** Pure TypeScript + Zod schemas in `shared/` (`FE-003`), consumed by both the React enquiry form and Express API endpoints.
- **Rules covered (PRD Section 7):**
  - Full Name (`FR-004`): trimmed, 2–80 chars, Unicode letters/spaces/apostrophes/hyphens/full stops, reject digits-only, repeated-character junk, and HTML/script markup; first-name derivation helper (first whitespace-separated token, title-cased for display).
  - Mobile (`FR-005`): strip spaces/hyphens/`+91`/`0` prefix, 10 digits starting with `6`–`9`, normalize to `+91XXXXXXXXXX`.
  - OTP (`FR-006`): 6 numeric digits.
  - Employment Type (`FR-007`): enum `'salaried' | 'self_employed'`, no default.
  - Net Monthly Income (`FR-008`): positive integer rupees (`> 0`, up to 9 digits), Indian digit grouping formatter (`1,25,000`) and parser.
  - City (`FR-009`): 2–60 chars, letters/spaces/hyphens/full stops, no markup, plus curated Indian cities list for autocomplete.
  - Consent (`FR-010`): boolean literal `true` required.

### Centralized Configuration (`ARCH-02`, `FE-005`)
- All `[PENDING]` client-supplied values live in a single typed config module + `.env.example`:
  - Company name, official phone number, WhatsApp number & prefilled message (`FR-016`)
  - Callback commitment wording & working hours (safe public defaults with **zero** `[VERIFY` or placeholder tokens exposed, `AC-039`)
  - Exact consent text (`FR-010`), Privacy Policy & Terms URLs/versions (`SEC-010`)
  - Rate/disbursal disclaimers (`AC-002`, `AC-033`)
  - OTP rules (expiry, resend cooldown, max resends, max attempts)

### Database Foundation (`TR-005`, `DATA-01`)
- **Local dev & test driver:** SQLite (`better-sqlite3`) for zero-setup local development and fast automated tests, behind a clean repository/adapter interface with PostgreSQL-ready SQL migrations/schema for production (`Section 10`).

### Claude's Discretion
- Exact folder structure inside `frontend/src/`, `backend/src/`, and `shared/src/`
- Exact curated list of major Indian cities for `FR-009` autocomplete
- Exact ESLint/Prettier rule tuning beyond `jsx-a11y` and strict TS

</decisions>

<specifics>
## Specific Ideas

- Ensure `npm run build`, `npm run lint`, and `npm test` work from the root workspace in one command.
- Keep `shared/` buildable/importable cleanly by both Vite (`frontend/`) and Node/tsx (`backend/`) without ESM/CJS friction.

</specifics>

<deferred>
## Deferred Ideas

- Admin Lead Management Dashboard (`API-005`) — deferred to v2
- Self-employed criteria & document checklist (`OQ-03`, `OQ-04`) — pending client content
- Live DLT SMS provider & CRM webhook credentials — adapter interface in Phase 2, live keys when supplied

</deferred>

---

*Phase: 01-scaffolding-validation-config*
*Context gathered: 2026-12-15*
