/**
 * IP-based rate limiting middleware (sliding window).
 *
 * Tracks requests per IP in memory with a fixed window. Returns 429 when the
 * limit is exceeded. In production this should be backed by Redis.
 */

import type { RequestHandler } from "express";

interface WindowEntry {
  count: number;
  resetAt: number;
}

const windows = new Map<string, WindowEntry>();

// Defaults can be overridden via env.
const DEFAULT_LIMIT = 60; // requests
const DEFAULT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_TRACKED_IPS = 10_000;

function pruneExpiredWindows(now: number): void {
  for (const [key, entry] of windows.entries()) {
    if (now >= entry.resetAt) {
      windows.delete(key);
    }
  }
}

function getLimit(): number {
  const n = parseInt(process.env.LEAD_RATE_LIMIT ?? String(DEFAULT_LIMIT), 10);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_LIMIT;
}

function getWindowMs(): number {
  const n = parseInt(process.env.LEAD_RATE_WINDOW_MS ?? String(DEFAULT_WINDOW_MS), 10);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_WINDOW_MS;
}

export function resetRateLimitForTests(): void {
  windows.clear();
}

export function rateLimitHandler(): RequestHandler {
  const limit = getLimit();
  const windowMs = getWindowMs();

  return (req, res, next) => {
    const ip = req.ip ?? req.socket?.remoteAddress ?? "unknown";
    const now = Date.now();
    if (windows.size > MAX_TRACKED_IPS) {
      pruneExpiredWindows(now);
      // If still over cap after evicting expired entries, evict oldest entry.
      if (windows.size > MAX_TRACKED_IPS) {
        const oldestKey = windows.keys().next().value;
        if (oldestKey !== undefined) windows.delete(oldestKey);
      }
    }
    const entry = windows.get(ip);

    if (!entry || now >= entry.resetAt) {
      if (entry) windows.delete(ip);
      windows.set(ip, { count: 1, resetAt: now + windowMs });
      res.set({
        "RateLimit-Limit": String(limit),
        "RateLimit-Remaining": String(Math.max(0, limit - 1)),
        "RateLimit-Reset": String(Math.floor((now + windowMs) / 1000)),
      });
      return next();
    }

    if (entry.count >= limit) {
      res.set({
        "RateLimit-Limit": String(limit),
        "RateLimit-Remaining": "0",
        "RateLimit-Reset": String(Math.floor(entry.resetAt / 1000)),
        "Retry-After": String(Math.ceil((entry.resetAt - now) / 1000)),
      });
      return res.status(429).json({
        error: "too_many_requests",
        message: "Too many enquiry attempts. Please try again later.",
      });
    }

    entry.count += 1;
    res.set({
      "RateLimit-Limit": String(limit),
      "RateLimit-Remaining": String(Math.max(0, limit - entry.count)),
      "RateLimit-Reset": String(Math.floor(entry.resetAt / 1000)),
    });
    next();
  };
}
