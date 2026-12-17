/**
 * Cloudflare Turnstile server-side verification.
 *
 * Every submitted Turnstile token is verified through Cloudflare Siteverify:
 *   POST https://challenges.cloudflare.com/turnstile/v0/siteverify
 *
 * Tokens are reserved before calling Siteverify so concurrent requests with
 * the same token cannot both succeed. Failed verifications release the
 * reservation; successful verifications retain it for 5 minutes (single-use).
 * Cloudflare's dummy test token is exempted from replay caching ONLY when
 * explicit non-production test configuration is active.
 */

import fetch from "node-fetch";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const CLOUDFLARE_DUMMY_TOKEN = "XXXX.DUMMY.TOKEN.XXXX";
const CLOUDFLARE_TEST_SECRET = "1x0000000000000000000000000000000AA";

// Tokens used or in-flight within the last TTL are rejected on reuse.
const USED_TOKEN_TTL_MS = 5 * 60 * 1000; // 5 minutes
const reservedTokens = new Map<string, { expiresAt: number }>();

function pruneReservedTokens(): void {
  const now = Date.now();
  for (const [token, { expiresAt }] of reservedTokens.entries()) {
    if (expiresAt <= now) reservedTokens.delete(token);
  }
}

export interface TurnstileVerifyResult {
  success: boolean;
  errorCodes: string[];
  reason?: string;
}

export interface TurnstileServiceConfig {
  secretKey: string;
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

  private isNonProdDummyTestMode(token: string): boolean {
    return (
      process.env.NODE_ENV !== "production" &&
      this.secretKey === CLOUDFLARE_TEST_SECRET &&
      token === CLOUDFLARE_DUMMY_TOKEN
    );
  }

  async verify(token: string, remoteip?: string): Promise<TurnstileVerifyResult> {
    pruneReservedTokens();

    if (!token || typeof token !== "string") {
      return { success: false, errorCodes: ["missing-input-response"], reason: "missing_token" };
    }

    const skipReplayCache = this.isNonProdDummyTestMode(token);

    if (!skipReplayCache) {
      if (reservedTokens.has(token)) {
        return {
          success: false,
          errorCodes: ["duplicate-token"],
          reason: "reused_token",
        };
      }
      // Reserve token before Siteverify to block concurrent in-flight replays.
      reservedTokens.set(token, { expiresAt: Date.now() + USED_TOKEN_TTL_MS });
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
        signal: AbortSignal.timeout(10000),
      });

      const json = (await res.json()) as {
        success?: boolean;
        "error-codes"?: string[];
      };

      if (json.success) {
        if (!skipReplayCache) {
          reservedTokens.set(token, { expiresAt: Date.now() + USED_TOKEN_TTL_MS });
        }
        return { success: true, errorCodes: [] };
      }

      if (!skipReplayCache) {
        reservedTokens.delete(token);
      }

      return {
        success: false,
        errorCodes: json["error-codes"] ?? [],
        reason: json["error-codes"]?.includes("timeout-or-duplicate")
          ? "expired_or_reused_token"
          : "invalid_token",
      };
    } catch {
      if (!skipReplayCache) {
        reservedTokens.delete(token);
      }
      return {
        success: false,
        errorCodes: ["cloudflare_unavailable"],
        reason: "cloudflare_unavailable",
      };
    }
  }
}
