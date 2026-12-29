import { describe, expect, it } from "vitest";
import { FixedWindowRateLimiter } from "./rate-limit";
import { enforceRateLimit } from "./request-rate-limit";

describe("enforceRateLimit", () => {
  it("allows traffic within the limit", () => {
    const limiter = new FixedWindowRateLimiter({ limit: 1, windowMs: 60_000 });
    const request = new Request("http://127.0.0.1:3000/api/newsletter", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.10" },
    });

    expect(enforceRateLimit(request, limiter, ["127.0.0.1"])).toBeNull();
  });

  it("returns 429 with Retry-After when the limit is exceeded", async () => {
    let now = 0;
    const limiter = new FixedWindowRateLimiter({
      limit: 1,
      windowMs: 60_000,
      now: () => now,
    });
    const request = new Request("http://127.0.0.1:3000/api/checkout", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.20" },
    });

    expect(enforceRateLimit(request, limiter, ["127.0.0.1"])).toBeNull();
    now = 1_000;
    const response = enforceRateLimit(request, limiter, ["127.0.0.1"]);

    expect(response?.status).toBe(429);
    expect(response?.headers.get("Retry-After")).toBe("59");
    expect(await response?.json()).toEqual({
      error: "Zu viele Anfragen. Bitte versuche es später erneut.",
      code: "RATE_LIMITED",
    });
  });

  it("uses one fail-closed bucket when no trustworthy client IP exists", () => {
    const limiter = new FixedWindowRateLimiter({ limit: 1, windowMs: 60_000 });
    const first = new Request("http://127.0.0.1:3000/api/checkout", {
      method: "POST",
    });
    const second = new Request("http://127.0.0.1:3000/api/checkout", {
      method: "POST",
      headers: { "x-forwarded-for": "127.0.0.1" },
    });

    expect(enforceRateLimit(first, limiter, ["127.0.0.1"])).toBeNull();
    expect(enforceRateLimit(second, limiter, ["127.0.0.1"])?.status).toBe(429);
  });
});
