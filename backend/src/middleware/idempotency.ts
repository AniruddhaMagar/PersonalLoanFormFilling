/**
 * Idempotency protection middleware.
 *
 * Clients send an Idempotency-Key header (UUID). The first request with a
 * given key is processed; concurrent in-flight requests with the same key
 * wait for and reuse the first request's stored result; subsequent replays
 * receive the cached original response (status + body). Keys expire after 24h.
 */

import type { RequestHandler } from "express";

interface CachedResponse {
  status: number;
  body: unknown;
  createdAt: number;
}

const cache = new Map<string, CachedResponse>();
const inFlight = new Map<string, Promise<CachedResponse>>();
const TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function prune(): void {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (now - value.createdAt > TTL_MS) cache.delete(key);
  }
}

setInterval(prune, 60 * 60 * 1000).unref();

export function resetIdempotencyForTests(): void {
  cache.clear();
  inFlight.clear();
}

export function idempotencyHandler(): RequestHandler {
  return (req, res, next) => {
    const rawKey = req.headers["idempotency-key"];
    if (!rawKey || typeof rawKey !== "string" || !rawKey.trim()) {
      return next();
    }
    const key = rawKey.trim();
    prune();

    const cached = cache.get(key);
    if (cached) {
      return res.status(cached.status).json(cached.body);
    }

    const pending = inFlight.get(key);
    if (pending) {
      void pending
        .then((result) => {
          if (!res.headersSent) {
            res.status(result.status).json(result.body);
          }
        })
        .catch(next);
      return;
    }

    let resolveInFlight!: (value: CachedResponse) => void;
    let rejectInFlight!: (err: unknown) => void;
    const promise = new Promise<CachedResponse>((resolve, reject) => {
      resolveInFlight = resolve;
      rejectInFlight = reject;
    });
    inFlight.set(key, promise);

    let settled = false;
    const originalJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      const result: CachedResponse = {
        status: res.statusCode,
        body,
        createdAt: Date.now(),
      };
      cache.set(key, result);
      if (!settled) {
        settled = true;
        inFlight.delete(key);
        resolveInFlight(result);
      }
      return originalJson(body);
    }) as typeof res.json;

    res.on("close", () => {
      if (!settled) {
        settled = true;
        inFlight.delete(key);
        rejectInFlight(new Error("Request closed before completing"));
      }
    });

    next();
  };
}
