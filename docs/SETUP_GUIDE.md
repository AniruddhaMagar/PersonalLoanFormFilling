# Client & Developer Setup Guide: Cloudflare Turnstile & Google Sheets

This guide covers setting up **Cloudflare Turnstile (Free / Managed mode)** and **Google Sheets API** for **Dynamic Financial Services — Personal Loan Enquiry Website**.

> **Important:** Do not commit `.env` files or service-account JSON keys to Git. Use `CLIENT_COMPANY_EMAIL` and `DEVELOPER_EMAIL` placeholders below when coordinating access.

---

## 1. Cloudflare Turnstile Setup (Client-Owned Account)

1. **Create Account:** The client creates a free Cloudflare account at <https://dash.cloudflare.com/> using `CLIENT_COMPANY_EMAIL` (never share the owner password).
2. **Open Turnstile:** In the Cloudflare dashboard sidebar, open **Turnstile** (<https://developers.cloudflare.com/turnstile/>).
3. **Add Widget:** Click **Add Widget** and name it **Dynamic Financial Services — Personal Loan Enquiry**.
4. **Configure Hostnames:**
   - Add your production domain (pending client confirmation, e.g. `loans.example.com`).
   - Add `localhost` for local development.
5. **Select Widget Mode:** Choose **Managed** mode (recommended free plan default).
6. **Obtain Keys:** Copy the **Site Key** (`VITE_TURNSTILE_SITE_KEY`) and **Secret Key** (`TURNSTILE_SECRET_KEY`).
   - `VITE_TURNSTILE_SITE_KEY` is public and goes in `frontend/.env`.
   - `TURNSTILE_SECRET_KEY` is private and goes **only** in `backend/.env` (or root `.env` for backend). Never expose it in `VITE_*` variables.
7. **Invite Developer (Least Privilege):** Go to **Manage Account → Members**, invite `DEVELOPER_EMAIL` with least-privilege access (do not transfer permanent account ownership).
8. **Test Integration:**
   - Start backend (`npm run dev:backend`) and frontend (`npm run dev:frontend`).
   - Open `http://localhost:5173`, complete the enquiry form, pass Turnstile, click **Check Now**, and verify the backend logs/DB record `verification_method = 'turnstile_captcha'` and redirects to `/thank-you`.

---

## 2. Google Sheets Setup (Private Admin Spreadsheet)

1. **Company-Controlled Google Account & Sheet:**
   - Using `CLIENT_COMPANY_EMAIL` (or a nominated company Google Workspace account), create a new **private** Google Spreadsheet in Google Drive.
   - Do **not** publish the sheet to the web or share it with "Anyone with the link". Only authorized Dynamic Financial Services admins should have access.
   - Copy the **Spreadsheet ID** from the URL: `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`.
   - Note the tab name (default: `Sheet1`).
2. **Enable Google Sheets API:**
   - In Google Cloud Console (<https://console.cloud.google.com/>), create or select a project owned by the company account.
   - Enable **Google Sheets API** (<https://developers.google.com/workspace/sheets/api>).
3. **Create Service Account:**
   - Go to **IAM & Admin → Service Accounts → Create Service Account** (e.g., `pl-enquiry-sheets-sync`).
   - Create a JSON key and extract `client_email` (`GOOGLE_SERVICE_ACCOUNT_EMAIL`) and `private_key` (`GOOGLE_PRIVATE_KEY`).
4. **Share the Spreadsheet:**
   - In the private Google Sheet, click **Share** and grant **Editor** access to `GOOGLE_SERVICE_ACCOUNT_EMAIL`.
5. **Configure Backend Environment Variables:**
   ```env
   GOOGLE_SHEETS_SPREADSHEET_ID=<SPREADSHEET_ID>
   GOOGLE_SHEETS_SHEET_NAME=Sheet1
   GOOGLE_SERVICE_ACCOUNT_EMAIL=<service-account>@<project>.iam.gserviceaccount.com
   GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```
6. **Verify Real End-to-End Delivery:**
   - Submit a test enquiry on the website.
   - Confirm the backend persists the lead in SQLite (`leads` + `lead_delivery_jobs`), appends 1 row with the 12 columns (`Lead ID`, `Submission Date`, `Full Name`, `Mobile Number`, `Employment Type`, `Monthly Income`, `City`, `Consent`, `Consent Version`, `Lead Status`, `Verification Method`, `Spreadsheet Sync Status`), and marks the delivery job `success`.

---

## 3. Environment Variables Reference

| Variable | Scope | Required in Prod | Purpose |
|---|---|---|---|
| `NODE_ENV` | Backend | Yes | `development`, `test`, or `production` |
| `PORT` | Backend | Yes | HTTP port (default `4000`) |
| `DATABASE_URL` | Backend | Yes | Local dev: `file:./data/leads.sqlite`; Production (Render): `postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require` |
| `FRONTEND_ORIGIN` | Backend | Yes | Allowed CORS origin (e.g. `https://...`) |
| `TURNSTILE_SECRET_KEY` | Backend only | Yes | Cloudflare Siteverify secret (never test key in prod) |
| `TOKEN_SECRET` | Backend only | Yes | 32+ char secret for token signing |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | Backend only | Yes | Target private Google Sheet ID |
| `GOOGLE_SHEETS_SHEET_NAME` | Backend only | Yes | Sheet tab name (default `Sheet1`) |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Backend only | Yes | Google Cloud service account email |
| `GOOGLE_PRIVATE_KEY` | Backend only | Yes | Service account RSA private key |
| `LEAD_RATE_LIMIT` | Backend | Optional | Max requests per IP per window (default `60`) |
| `LEAD_RATE_WINDOW_MS` | Backend | Optional | Rate-limit window in ms (default `60000`) |
| `VITE_API_BASE_URL` | Frontend | Optional | Backend origin in prod; empty in dev (Vite proxy) |
| `VITE_TURNSTILE_SITE_KEY` | Frontend | Yes | Public Cloudflare Turnstile Site Key |

---

## 4. Implementation Status vs. Pending Client Setup

- **Implemented & Tested (Mock/Local):**
  - Full-stack React + Express + TypeScript + `node:sqlite` database + `@pl/shared` Zod validation.
  - Cloudflare Turnstile Managed widget + server-side Siteverify integration (tested with mocked Cloudflare responses).
  - Rate limiting, `Idempotency-Key` replay, recent-mobile duplicate protection, hashed confirmation tokens, and `/thank-you` refresh handling.
  - Official `googleapis` Google Sheets adapter + persistent `lead_delivery_jobs` retry/recovery worker (tested with `MockSheetsAdapter`).
- **Pending Client Setup (Required Before Production Launch):**
  - Production domain name & Cloudflare Turnstile Site/Secret keys (`CLIENT_COMPANY_EMAIL` / `DEVELOPER_EMAIL` invite).
  - Private Google Sheet ID & Google Cloud service account credentials.
  - Final client-approved Privacy Policy/Terms copy, contact WhatsApp number, and Indian DPDP/compliance sign-off.
