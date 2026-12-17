/**
 * HTTP server entrypoint.
 *
 * Starts the Express app on PORT (default 4000), validates required
 * configuration at startup, and kicks off the persistent delivery worker so
 * pending/failed Google Sheets jobs are recovered after a restart.
 */

import { createApp, startDeliveryWorker } from "./app";
import { getServerEnv, resetServerEnvForTests } from "./config/env";

async function main() {
  // Validates required env at startup; throws if missing/malformed.
  const env = getServerEnv();

  const app = createApp();
  const port = env.PORT;

  const server = app.listen(port, () => {
    console.log(
      `[personal-loan-api] listening on http://localhost:${port} (${env.NODE_ENV})`
    );
  });

  // Recover pending/failed delivery jobs after backend restart.
  startDeliveryWorker(30000);

  const graceful = (signal: string) => {
    console.log(`[personal-loan-api] ${signal} received, shutting down`);
    server.close(() => process.exit(0));
  };

  process.on("SIGTERM", () => graceful("SIGTERM"));
  process.on("SIGINT", () => graceful("SIGINT"));
}

main().catch((err) => {
  console.error("[personal-loan-api] startup failed:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});

export { resetServerEnvForTests };
