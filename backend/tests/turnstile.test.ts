import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFetch = vi.fn();
vi.mock("node-fetch", () => ({
  default: (...args: unknown[]) => mockFetch(...args),
}));

import { TurnstileService } from "../src/services/turnstile";

describe("TurnstileService", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("rejects missing token", async () => {
    const svc = new TurnstileService({ secretKey: "test-secret" });
    const res = await svc.verify("");
    expect(res.success).toBe(false);
    expect(res.reason).toBe("missing_token");
  });

  it("accepts valid token once and rejects reused token", async () => {
    mockFetch.mockResolvedValue({
      json: async () => ({ success: true }),
    });
    const svc = new TurnstileService({ secretKey: "test-secret" });

    const first = await svc.verify("unique-valid-token-1", "127.0.0.1");
    expect(first.success).toBe(true);

    const replay = await svc.verify("unique-valid-token-1", "127.0.0.1");
    expect(replay.success).toBe(false);
    expect(replay.reason).toBe("reused_token");
  });

  it("rejects invalid token from Cloudflare", async () => {
    mockFetch.mockResolvedValue({
      json: async () => ({ success: false, "error-codes": ["invalid-input-response"] }),
    });
    const svc = new TurnstileService({ secretKey: "test-secret" });
    const res = await svc.verify("bad-token");
    expect(res.success).toBe(false);
    expect(res.reason).toBe("invalid_token");
  });

  it("rejects expired token (timeout-or-duplicate)", async () => {
    mockFetch.mockResolvedValue({
      json: async () => ({ success: false, "error-codes": ["timeout-or-duplicate"] }),
    });
    const svc = new TurnstileService({ secretKey: "test-secret" });
    const res = await svc.verify("expired-token");
    expect(res.success).toBe(false);
    expect(res.reason).toBe("expired_or_reused_token");
  });

  it("fails safely when Cloudflare API is unavailable", async () => {
    mockFetch.mockRejectedValue(new Error("network timeout"));
    const svc = new TurnstileService({ secretKey: "test-secret" });
    const res = await svc.verify("network-fail-token");
    expect(res.success).toBe(false);
    expect(res.reason).toBe("cloudflare_unavailable");
  });
});
