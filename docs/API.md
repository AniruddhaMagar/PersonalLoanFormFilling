# API Documentation: Personal Loan Lead Generation API

Base path: `/api/v1` (HTTPS + JSON in production)

## 1. Health Check
`GET /api/v1/health`
- **200 OK:** `{ "status": "ok", "service": "personal-loan-enquiry", "company": "Dynamic Financial Services", "consentVersion": "v1.0" }`

## 2. Submit Lead Enquiry
`POST /api/v1/leads`
- **Headers:**
  - `Content-Type: application/json`
  - `Idempotency-Key: <uuid>` (required)
- **Request Body:**
  ```json
  {
    "fullName": "Anita Rao",
    "mobile": "+919876543210",
    "employmentType": "salaried",
    "netMonthlyIncome": "45,000",
    "city": "Pune",
    "consent": true,
    "consentVersion": "v1.0",
    "turnstileToken": "<cloudflare-turnstile-token>",
    "idempotencyKey": "<uuid>",
    "utmSource": "google",
    "utmMedium": "cpc",
    "utmCampaign": "personal_loan"
  }
  ```
- **Server-Side Processing Order:**
  1. Zod schema validation (`fullName`, Indian `+91[6-9]\d{9}` mobile, `salaried | self_employed`, positive integer income, `city`, `consent === true`, `turnstileToken`, `idempotencyKey`).
  2. Idempotency replay check (`Idempotency-Key`).
  3. Mandatory Cloudflare Turnstile Siteverify (`POST https://challenges.cloudflare.com/turnstile/v0/siteverify`) with single-use token enforcement.
  4. Duplicate mobile check (rejects repeat mobile within 15 minutes with `409 duplicate_lead`).
  5. Transactional database persistence (`leads` with `verification_method = 'turnstile_captcha'`, `consent_records`, `lead_attribution`, `lead_status_history`, `lead_delivery_jobs`).
  6. Asynchronous Google Sheets delivery job execution (with exponential backoff retries on failure).
- **201 Created:** `{ "leadId": "PL-...", "confirmationToken": "<opaque-token>", "redirectUrl": "/thank-you" }`
- **200 OK (Idempotent Replay):** `{ "leadId": "PL-...", "confirmationToken": null, "redirectUrl": "/thank-you", "message": "Enquiry already recorded." }`
- **Errors:** `400` (`validation_error`, `missing_idempotency_key`, `turnstile_missing`, `turnstile_invalid`, `turnstile_reused`, `turnstile_expired`, `turnstile_unavailable`), `409` (`duplicate_lead`), `429` (`too_many_requests`).

## 3. Confirmation Lookup (Thank You Page)
`GET /api/v1/leads/confirmation`
- **Headers:** `X-Confirmation-Token: <opaque-token>` (never passed in URL query string)
- **200 OK:** `{ "firstName": "Anita", "transactionId": "PL-..." }` (returns no mobile, income, or city)
- **401 Unauthorized:** `{ "error": "invalid_or_expired_token", "message": "..." }`
