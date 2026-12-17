/**
 * Express application factory.
 *
 * Mounts security middleware (helmet, CORS restricted to FRONTEND_ORIGIN,
 * JSON body parsing), the health endpoint, and the lead routes. Secrets are
 * never reflected in any response.
 */

import express from "express";
import helmet from "helmet";
import cors from "cors";
import { APP_SERVICE_NAME } from "@pl/shared";
import { getServerEnv, resetServerEnvForTests } from "./config/env.js";
import { rateLimitHandler, idempotencyHandler } from "./middleware/index.js";
import { createLeadsRouter } from "./routes/leads.js";
import { TurnstileService } from "./services/turnstile.js";
import { Database } from "./services/database.js";
import {
  GoogleSheetsAdapter,
  MockSheetsAdapter,
  type SheetsAdapter,
} from "./services/sheets.js";
import { DeliveryService } from "./services/delivery.js";

let _app: express.Application | null = null;
let _db: Database | null = null;
let _delivery: DeliveryService | null = null;

export interface CreateAppOptions {
  sheetsAdapter?: SheetsAdapter;
  turnstileService?: TurnstileService;
  database?: Database;
}

export function createApp(options: CreateAppOptions = {}): express.Application {
  if (_app && !options.sheetsAdapter && !options.turnstileService && !options.database) {
    return _app;
  }

  const env = getServerEnv();
  const turnstile =
    options.turnstileService ??
    new TurnstileService({
      secretKey: env.TURNSTILE_SECRET_KEY,
      expectedSiteKey: env.TURNSTILE_SITE_KEY,
    });

  // Database
  _db = options.database ?? new Database(env.DATABASE_URL);

  // Sheets adapter: real when credentials configured; fail fast in production.
  let sheetsAdapter: SheetsAdapter;
  if (options.sheetsAdapter) {
    sheetsAdapter = options.sheetsAdapter;
  } else if (
    env.GOOGLE_SHEETS_SPREADSHEET_ID &&
    env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    env.GOOGLE_PRIVATE_KEY
  ) {
    sheetsAdapter = new GoogleSheetsAdapter({
      spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
      sheetName: env.GOOGLE_SHEETS_SHEET_NAME,
      serviceAccountEmail: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      privateKey: env.GOOGLE_PRIVATE_KEY,
    });
  } else if (env.NODE_ENV === "production") {
    const missing: string[] = [];
    if (!env.GOOGLE_SHEETS_SPREADSHEET_ID) missing.push("GOOGLE_SHEETS_SPREADSHEET_ID");
    if (!env.GOOGLE_SERVICE_ACCOUNT_EMAIL) missing.push("GOOGLE_SERVICE_ACCOUNT_EMAIL");
    if (!env.GOOGLE_PRIVATE_KEY) missing.push("GOOGLE_PRIVATE_KEY");
    throw new Error(
      `Google Sheets credentials are required in production. Missing: ${missing.join(", ")}`
    );
  } else {
    sheetsAdapter = new MockSheetsAdapter();
  }

  const delivery = new DeliveryService(_db, sheetsAdapter);
  _delivery = delivery;

  const app = express();

  // Behind Render's single reverse proxy in production, trust 1 hop so req.ip
  // reflects the client IP without trusting arbitrary X-Forwarded-For headers.
  app.set("trust proxy", env.NODE_ENV === "production" ? 1 : false);

  app.use(express.json({ limit: "100kb" }));

  // Security headers
  app.use(helmet());
  app.use(
    helmet.crossOriginResourcePolicy({ policy: "cross-origin" })
  );

  // CORS restricted to the frontend origin (never wildcard).
  app.use(
    cors({
      origin: env.FRONTEND_ORIGIN,
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Idempotency-Key", "X-Confirmation-Token"],
      maxAge: 86400,
    })
  );

  // Root status route (avoids Express's default "Cannot GET /" when visiting :4000 directly).
  app.get("/", (_req, res) => {
    res.json({
      status: "ok",
      service: APP_SERVICE_NAME,
      health: "/api/v1/health",
    });
  });

  // Health check (no secrets exposed).
  app.get("/api/v1/health", (_req, res) => {
    res.json({
      status: "ok",
      service: APP_SERVICE_NAME,
      company: env.clientConfig.brand.companyName,
      consentVersion: env.clientConfig.legal.consentVersion,
    });
  });

  // Lead routes with rate limiting + idempotency.
  app.use(
    "/api/v1/leads",
    rateLimitHandler(),
    idempotencyHandler(),
    createLeadsRouter({
      db: _db,
      turnstile,
      delivery,
    })
  );

  // 404 for unknown API paths.
  app.use("/api/v1", (_req, res) => {
    res.status(404).json({ error: "not_found", message: "API endpoint not found." });
  });

  // Terminal error handler: preserve parser/4xx status codes without leaking internals.
  app.use(
    (
      err: Error & { status?: number; statusCode?: number; type?: string },
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      const rawStatus = err.status ?? err.statusCode ?? 500;
      const status = rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
      if (status < 500) {
        const message =
          err.type === "entity.parse.failed"
            ? "Malformed JSON request body."
            : err.type === "entity.too.large"
              ? "Request payload is too large."
              : "Invalid request.";
        res.status(status).json({ error: "bad_request", message });
        return;
      }
      res.status(500).json({
        error: "internal_error",
        message: "An unexpected error occurred. Please try again.",
      });
    }
  );

  if (!options.sheetsAdapter && !options.turnstileService && !options.database) {
    _app = app;
  }
  return app;
}

export function resetAppForTests(): void {
  _app = null;
  if (_delivery) {
    _delivery.stop();
    _delivery = null;
  }
  if (_db) {
    void _db.close();
    _db = null;
  }
  resetServerEnvForTests();
}

export { resetServerEnvForTests };

export function getDb(): Database | null {
  return _db;
}

export function getDelivery(): DeliveryService | null {
  return _delivery;
}

export function startDeliveryWorker(intervalMs = 30000): void {
  if (_delivery) {
    _delivery.start(intervalMs);
  }
}
