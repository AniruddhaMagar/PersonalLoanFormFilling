/**
 * Server-side environment configuration.
 *
 * Reads .env (development) and process.env, validates required configuration
 * at startup, and fails fast if any mandatory value is missing or malformed.
 * Secrets (TURNSTILE_SECRET_KEY, GOOGLE_PRIVATE_KEY, TOKEN_SECRET) never
 * leave the backend and are never exposed over HTTP.
 */

import { config as dotenvConfig } from "dotenv";
import { z } from "zod";
import { createClientConfig, type ClientConfig } from "@pl/shared";
import { isPostgresUrl } from "../services/database.js";

dotenvConfig();

// Cloudflare's official dummy secret keys for automated tests only — never allowed in production.
const CLOUDFLARE_TEST_SECRET_KEY = "1x0000000000000000000000000000000AA";
const CLOUDFLARE_TEST_SECRET_KEYS = new Set([
  CLOUDFLARE_TEST_SECRET_KEY,
  "2x0000000000000000000000000000000AA",
  "3x0000000000000000000000000000000AA",
]);

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z
    .string()
    .default("4000")
    .transform((v) => {
      const n = parseInt(v, 10);
      if (!Number.isFinite(n) || n <= 0 || n > 65535) {
        throw new Error(`Invalid PORT: ${v}`);
      }
      return n;
    }),
  DATABASE_URL: z.string().default("file:./data/leads.sqlite"),
  FRONTEND_ORIGIN: z.string().url().default("http://localhost:5173"),
  TURNSTILE_SECRET_KEY: z.string().min(1).optional(),
  TURNSTILE_SITE_KEY: z.string().min(1).optional(),
  GOOGLE_SHEETS_SPREADSHEET_ID: z.string().optional(),
  GOOGLE_SHEETS_SHEET_NAME: z.string().default("Sheet1"),
  GOOGLE_SERVICE_ACCOUNT_EMAIL: z.string().optional(),
  GOOGLE_PRIVATE_KEY: z.string().optional(),
  TOKEN_SECRET: z.string().min(32).optional(),
});

export type ServerEnv = Omit<
  z.infer<typeof envSchema>,
  "TURNSTILE_SECRET_KEY" | "TOKEN_SECRET"
> & {
  TURNSTILE_SECRET_KEY: string;
  TOKEN_SECRET: string;
  clientConfig: ClientConfig;
};

let _serverEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (_serverEnv) return _serverEnv;

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = Object.keys(parsed.error.flatten().fieldErrors);
    throw new Error(
      `Missing or invalid required environment variables: ${missing.join(", ")}`
    );
  }

  const data = parsed.data;
  const isProd = data.NODE_ENV === "production";

  if (isProd && !isPostgresUrl(data.DATABASE_URL)) {
    throw new Error(
      "DATABASE_URL must be a PostgreSQL connection string (postgresql://...) in production."
    );
  }

  const turnstileSecret =
    data.TURNSTILE_SECRET_KEY ??
    (isProd ? "" : CLOUDFLARE_TEST_SECRET_KEY);

  if (!turnstileSecret) {
    throw new Error("TURNSTILE_SECRET_KEY is required in production.");
  }
  if (isProd && CLOUDFLARE_TEST_SECRET_KEYS.has(turnstileSecret)) {
    throw new Error("Cloudflare testing secret key cannot be used in production.");
  }

  const tokenSecret =
    data.TOKEN_SECRET ??
    (isProd ? "" : "dev-only-token-secret-do-not-use-in-production-32chars");

  if (!tokenSecret || tokenSecret.length < 32) {
    throw new Error("TOKEN_SECRET (min 32 chars) is required in production.");
  }

  // Normalize escaped newlines in private key if provided via .env
  const normalizedPrivateKey = data.GOOGLE_PRIVATE_KEY
    ? data.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n")
    : undefined;

  _serverEnv = {
    ...data,
    TURNSTILE_SECRET_KEY: turnstileSecret,
    TOKEN_SECRET: tokenSecret,
    GOOGLE_PRIVATE_KEY: normalizedPrivateKey,
    clientConfig: createClientConfig(),
  };
  return _serverEnv;
}

export function resetServerEnvForTests(): void {
  _serverEnv = null;
}
