/**
 * Idempotency protection middleware.
 *
 * Clients send an Idempotency-Key header (UUID). The first request with a
 * given key is processed; replayed requests with the same key receive the
 * cached original response (status + body). Keys expire after 24 hours.
 *
 * This protects against duplicate submissions from retries / double clicks.
 */

import type { RequestHandler } from "express";

interface CachedResponse {
  status: number;
  body: unknown;
  createdAt: number;
}

const cache = new Map<string, CachedResponse>();
const TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function prune(): void {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (now - value.createdAt > TTL_MS) cache.delete(key);
  }
}

setInterval(prune, 60 * 60 * 1000);

export function resetIdempotencyForTests(): void {
  cache.clear();
}

export function idempotencyHandler(): RequestHandler {
  return (req, res, next) => {
    const key = req.headers["idempotency-key"];
    if (!key || typeof key !== "string" || !key.trim()) {
      // No idempotency key: process normally (the route also validates).
      return next();
    }
    prune();
    const cached = cache.get(key.trim());
    if (cached) {
      return res.status(cached.status).json(cached.body);
    }

    // Intercept the response to cache it once sent.
    const originalJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      cache.set(key.trim(), { status: res.statusCode, body, createdAt: Date.now() });
      return originalJson(body);
    }) as typeof res.json;

    next();
  };
}
