/**
 * Lead API routes:
 *   POST /api/v1/leads              — submit a customer enquiry
 *   GET  /api/v1/leads/confirmation — lookup confirmation details (secure, token via header)
 *
 * Validation order: Zod schema -> Turnstile Siteverify -> duplicate/idempotency check
 * -> database persistence -> persistent delivery job. Never accept a lead on
 * frontend CAPTCHA claims alone; never lose a stored lead because Google Sheets
 * is unavailable.
 */

import { createHash } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import {
  deriveFirstName,
  leadSubmissionSchema,
  normalizeIndianMobile,
  parseIndianRupees,
  type LeadSubmissionInput,
} from "@pl/shared";
import { TurnstileService } from "../services/turnstile.js";
import { Database } from "../services/database.js";
import { DeliveryService } from "../services/delivery.js";

const CONFIRMATION_TOKEN_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

export function createLeadsRouter({
  db,
  turnstile,
  delivery,
}: {
  db: Database;
  turnstile: TurnstileService;
  delivery: DeliveryService;
}): Router {
  const router = Router();

  const send = (res: Response, status: number, body: unknown) =>
    res.status(status).json(body);

  function clientError(res: Response, message: string, code = "validation_error") {
    return send(res, 400, { error: code, message });
  }

  // ------------------------------------------------------------------
  // POST /api/v1/leads
  // ------------------------------------------------------------------

  router.post("/", async (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip ?? req.socket?.remoteAddress ?? "unknown";
    const userAgent = req.get("User-Agent") ?? undefined;

    // Idempotency key validation (header).
    const idempotencyKey = req.headers["idempotency-key"] as string | undefined;
    if (!idempotencyKey || !idempotencyKey.trim()) {
      return clientError(res, "Idempotency-Key header is required", "missing_idempotency_key");
    }

    // 1. Zod validation of all fields.
    const parse = leadSubmissionSchema.safeParse(req.body);
    if (!parse.success) {
      return clientError(
        res,
        "Invalid enquiry fields: " +
          parse.error.errors.map((e) => e.message).join("; "),
        "validation_error"
      );
    }
    const input = parse.data as LeadSubmissionInput;

    const normalizedMobile = normalizeIndianMobile(input.mobile);
    if (!normalizedMobile) {
      return clientError(
        res,
        "Enter a valid 10-digit Indian mobile number.",
        "invalid_mobile"
      );
    }

    const monthlyIncomeInt = parseIndianRupees(input.netMonthlyIncome);
    if (monthlyIncomeInt === null || monthlyIncomeInt <= 0) {
      return clientError(
        res,
        "Enter an amount greater than ₹0.",
        "invalid_income"
      );
    }

    // 2. Idempotent replay check before consuming Turnstile token.
    const existingByKey = await db.findLeadByIdempotencyKey(idempotencyKey.trim());
    if (existingByKey) {
      return send(res, 200, {
        leadId: existingByKey.lead_id,
        confirmationToken: null, // never re-issue token on replay
        redirectUrl: "/thank-you",
        message: "Enquiry already recorded.",
      });
    }

    // 3. Mandatory server-side Turnstile Siteverify. Never trust the frontend.
    const turnstileResult = await turnstile.verify(input.turnstileToken, ip);
    if (!turnstileResult.success) {
      let message = "Turnstile verification failed.";
      let code = "turnstile_invalid";
      if (turnstileResult.reason === "missing_token") {
        message = "Turnstile verification is required.";
        code = "turnstile_missing";
      } else if (turnstileResult.reason === "reused_token") {
        message = "This verification has already been used.";
        code = "turnstile_reused";
      } else if (turnstileResult.reason === "expired_or_reused_token") {
        message = "Verification expired or already used. Please try again.";
        code = "turnstile_expired";
      } else if (turnstileResult.reason === "cloudflare_unavailable") {
        message = "Verification service temporarily unavailable. Please try again.";
        code = "turnstile_unavailable";
      }
      return send(res, 400, { error: code, message });
    }

    // 4. Duplicate-submission protection: reject duplicate for same mobile.
    const existingByMobile = await db.findLeadByMobile(normalizedMobile);
    if (existingByMobile) {
      return send(res, 409, {
        error: "duplicate_lead",
        message: "An enquiry with this mobile number has already been submitted. Our team will contact you shortly.",
      });
    }

    // 5. Persist to database (transactional).
    let result;
    try {
      result = await db.createLead({
        fullName: input.fullName,
        mobile: normalizedMobile,
        employmentType: input.employmentType,
        netMonthlyIncome: monthlyIncomeInt,
        city: input.city,
        consentVersion: input.consentVersion,
        idempotencyKey: idempotencyKey.trim(),
        utmSource: input.utmSource,
        utmMedium: input.utmMedium,
        utmCampaign: input.utmCampaign,
        utmTerm: input.utmTerm,
        utmContent: input.utmContent,
        clickId: input.clickId,
        ipAddress: ip,
        userAgent,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Database error";
      const pgCode = (err as { code?: string } | null)?.code;
      if (message.includes("UNIQUE constraint failed") || pgCode === "23505") {
        return send(res, 200, {
          leadId: null,
          confirmationToken: null,
          redirectUrl: "/thank-you",
          message: "Enquiry already recorded.",
        });
      }
      return next(err);
    }

    // 6. Trigger persistent Google Sheets delivery job asynchronously.
    // Database commit happened first; Sheets delivery is retried independently
    // so a stored lead is never lost if Sheets is temporarily unavailable.
    void delivery.processDueJobs().catch(() => {
      // Non-fatal: job remains pending/failed in DB and will be retried.
    });

    return send(res, 201, {
      leadId: result.leadId,
      confirmationToken: result.confirmationToken,
      redirectUrl: "/thank-you",
    });
  });

  // ------------------------------------------------------------------
  // GET /api/v1/leads/confirmation
  // ------------------------------------------------------------------

  router.get("/confirmation", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.headers["x-confirmation-token"] as string | undefined;
      if (!token || !token.trim()) {
        return send(res, 401, {
          error: "invalid_or_expired_token",
          message: "Confirmation token is required.",
        });
      }

      const tokenHash = createHash("sha256").update(token.trim()).digest("hex");
      const lead = await db.findLeadByConfirmationTokenHash(tokenHash);
      if (!lead) {
        return send(res, 401, {
          error: "invalid_or_expired_token",
          message: "Invalid or expired confirmation token.",
        });
      }

      const ageMs = Date.now() - Date.parse(lead.submission_timestamp);
      if (!Number.isFinite(ageMs) || ageMs > CONFIRMATION_TOKEN_MAX_AGE_MS) {
        return send(res, 401, {
          error: "invalid_or_expired_token",
          message: "Confirmation token has expired.",
        });
      }

      await db.markConfirmationViewed(tokenHash);

      return send(res, 200, {
        firstName: deriveFirstName(lead.full_name),
        transactionId: lead.lead_id,
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
