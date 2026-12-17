/**
 * HTTP server entrypoint.
 *
 * Validates required env at startup, initializes the database schema
 * (PostgreSQL in production, SQLite in local dev), starts the Express app
 * on PORT, and starts the persistent delivery worker.
 */

import { createApp, getDb, getDelivery, startDeliveryWorker } from "./app.js";
import { getServerEnv, resetServerEnvForTests } from "./config/env.js";

async function main() {
  const env = getServerEnv();
  const app = createApp();
  const db = getDb();
  if (db) {
    await db.init();
  }

  const port = env.PORT;
  const server = app.listen(port, () => {
    console.log(
      `[personal-loan-api] listening on http://localhost:${port} (${env.NODE_ENV}, db=${db?.dialect ?? "unknown"})`
    );
  });

  startDeliveryWorker(30000);

  const graceful = (signal: string) => {
    console.log(`[personal-loan-api] ${signal} received, shutting down`);
    getDelivery()?.stop();
    server.close(() => {
      void getDb()
        ?.close()
        .finally(() => process.exit(0));
    });
  };

  process.on("SIGTERM", () => graceful("SIGTERM"));
  process.on("SIGINT", () => graceful("SIGINT"));
}

main().catch((err) => {
  console.error(
    "[personal-loan-api] startup failed:",
    err instanceof Error ? err.message : String(err)
  );
  process.exit(1);
});

export { resetServerEnvForTests };
