/**
 * Cloudflare Turnstile server-side verification.
 *
 * Every submitted Turnstile token is verified through Cloudflare Siteverify:
 *   POST https://challenges.cloudflare.com/turnstile/v0/siteverify
 *
 * The secret key (TURNSTILE_SECRET_KEY) is backend-only and is never exposed
 * to the browser. Testing keys are used only for automated tests / explicit
 * local development — never in production.
 *
 * Tokens expire after 5 minutes and are single-use. A small in-memory cache
 * tracks recently-used tokens to reject replays/reused tokens.
 */

import fetch from "node-fetch";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

// Tokens used within the last TTL are rejected on reuse (single-use enforcement).
const USED_TOKEN_TTL_MS = 5 * 60 * 1000; // 5 minutes
const usedTokens = new Map<string, { expiresAt: number }>();

function pruneUsedTokens(): void {
  const now = Date.now();
  for (const [token, { expiresAt }] of usedTokens.entries()) {
    if (expiresAt <= now) usedTokens.delete(token);
  }
}

export interface TurnstileVerifyResult {
  success: boolean;
  /** Cloudflare error-codes when success is false. */
  errorCodes: string[];
  /** Human-readable summary for safe error surfacing (no secrets). */
  reason?: string;
}

export interface TurnstileServiceConfig {
  secretKey: string;
  /** Optional expected site key to cross-check frontend tokens. */
  expectedSiteKey?: string;
}

export class TurnstileService {
  private readonly secretKey: string;
  private readonly expectedSiteKey?: string;

  constructor(config: TurnstileServiceConfig) {
    if (!config.secretKey) {
      throw new Error("TURNSTILE_SECRET_KEY is required");
    }
    this.secretKey = config.secretKey;
    this.expectedSiteKey = config.expectedSiteKey;
  }

  /**
   * Verify a Turnstile token. Rejects missing, invalid, expired, and reused
   * tokens. Fails safely (returns success: false) when Cloudflare is
   * unreachable.
   */
  async verify(token: string, remoteip?: string): Promise<TurnstileVerifyResult> {
    pruneUsedTokens();

    if (!token || typeof token !== "string") {
      return { success: false, errorCodes: ["missing-input-response"], reason: "missing_token" };
    }

    // Reuse enforcement: single-use token.
    if (usedTokens.has(token)) {
      return {
        success: false,
        errorCodes: ["duplicate-token"],
        reason: "reused_token",
      };
    }

    try {
      const body = new URLSearchParams();
      body.set("secret", this.secretKey);
      body.set("response", token);
      if (remoteip) body.set("remoteip", remoteip);

      const res = await fetch(SITEVERIFY_URL, {
        method: "POST",
        body,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        // Fail safely on network errors: catch below.
        signal: AbortSignal.timeout(10000),
      });

      const json = (await res.json()) as {
        success?: boolean;
        "error-codes"?: string[];
        hostname?: string;
        action?: string;
        cdata?: string;
      };

      if (json.success) {
        // Mark token as used (single-use).
        usedTokens.set(token, { expiresAt: Date.now() + USED_TOKEN_TTL_MS });
        return { success: true, errorCodes: [] };
      }

      return {
        success: false,
        errorCodes: json["error-codes"] ?? [],
        reason: json["error-codes"]?.includes("timeout-or-duplicate")
          ? "expired_or_reused_token"
          : "invalid_token",
      };
    } catch {
      // Cloudflare unavailable or request failed -> fail safely, do not
      // accept the lead.
      return {
        success: false,
        errorCodes: ["cloudflare_unavailable"],
        reason: "cloudflare_unavailable",
      };
    }
  }
}
