# Dynamic Financial Services — Personal Loan Enquiry

Lead-generation landing page and backend service for **Dynamic Financial Services**, built as an npm workspaces monorepo (`frontend`, `backend`, `shared`).

## Architecture

- **`frontend/`** — React 18, TypeScript, Vite, Tailwind CSS, React Hook Form, React Router, and Cloudflare Turnstile (`TurnstileField`).
- **`backend/`** — Node.js (`>=22.5.0`), Express, TypeScript, Zod, PostgreSQL (`pg`), and Google Sheets API (`googleapis`) with persistent delivery jobs and exponential-backoff retries.
- **`shared/`** — Shared Zod validation schemas, Indian mobile/income formatting helpers, and TypeScript types (`@pl/shared`).
- **`docs/`** — API documentation ([`docs/API.md`](docs/API.md)) and client/developer setup guide ([`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md)).

## Key Features

- **Customer Enquiry Form** — Collects full name, Indian 10-digit mobile number (`+91`), employment type (`salaried` / `self-employed`), monthly income, city, and explicit consent.
- **Bot Protection** — Cloudflare Turnstile (Managed mode) verified server-side via Cloudflare Siteverify before accepting any lead.
- **Reliability & Security** — Server-side Zod validation, IP rate limiting, idempotency-key support, duplicate-submission protection, Helmet security headers, and strict CORS.
- **Database & Google Sheets Sync** — Persists leads, consent records, attribution, status history, and delivery jobs in PostgreSQL (`DATABASE_URL`), then syncs unique leads to the client's private Google Spreadsheet via a Google Cloud service account.
- **Legal Policies** — Footer and consent checkbox link directly to the official Dynamic Financial Services [Privacy Policy](https://dynamicfs.co.in/privacy-policy) and [Terms & Conditions](https://dynamicfs.co.in/terms-and-conditions), with local routes (`/privacy-policy`, `/terms`, `/terms-and-conditions`) redirecting there as well.

## Prerequisites

- **Node.js** `>=22.5.0`
- **npm** (workspaces enabled)

## Getting Started

1. **Install dependencies** from the repository root:

   ```bash
   npm ci
   ```

2. **Configure environment variables** (never commit real `.env` files):

   - Copy `.env.example` (or `backend/.env.example`) to `.env` for backend configuration (`DATABASE_URL`, `FRONTEND_ORIGIN`, `TURNSTILE_SECRET_KEY`, `TOKEN_SECRET`, `GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_SHEETS_SHEET_NAME`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`).
   - Copy `frontend/.env.example` to `frontend/.env` for frontend configuration (`VITE_API_BASE_URL`, `VITE_TURNSTILE_SITE_KEY`).

3. **Run in development**:

   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

## Available Scripts (Root)

| Command | Description |
| --- | --- |
| `npm run build` | Build `shared`, `backend`, and `frontend` workspaces |
| `npm test` | Run Vitest suites across workspaces |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run TypeScript project checks |
| `npm run dev:backend` | Start backend dev server (`tsx watch`) |
| `npm run dev:frontend` | Start frontend Vite dev server |

## API Endpoints

- `POST /api/v1/leads` — Validates form input and Turnstile token, stores the lead and consent record, queues Google Sheets delivery, and returns a confirmation token.
- `GET /api/v1/leads/confirmation` — Returns minimal confirmation details (`firstName`, `transactionId`) for the `/thank-you` page.

See [`docs/API.md`](docs/API.md) for full request/response details.

## Deployment

- **Frontend (Vercel):** Configured via [`vercel.json`](vercel.json) (`npm run build --workspace=shared && npm run build --workspace=frontend`, output directory `frontend/dist`). Set `VITE_API_BASE_URL` and `VITE_TURNSTILE_SITE_KEY` in Vercel environment variables.
- **Backend (Render):** Build `shared` and `backend`, start with `npm start --workspace=backend`, and configure PostgreSQL `DATABASE_URL`, Turnstile, `TOKEN_SECRET`, `FRONTEND_ORIGIN`, and Google Sheets service account credentials. See [`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md) for step-by-step instructions.
