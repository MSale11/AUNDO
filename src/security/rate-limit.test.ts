import { describe, expect, it } from "vitest";
import {
  FixedWindowRateLimiter,
  type RateLimitEntry,
} from "./rate-limit";

describe("FixedWindowRateLimiter", () => {
  it("blocks requests above the limit and reports the remaining wait", () => {
    let now = 1_000;
    const limiter = new FixedWindowRateLimiter({
      limit: 2,
      windowMs: 60_000,
      now: () => now,
    });

    expect(limiter.consume("client")).toEqual({ allowed: true, retryAfterSeconds: 0 });
    expect(limiter.consume("client").allowed).toBe(true);
    now += 1_500;
    expect(limiter.consume("client")).toEqual({
      allowed: false,
      retryAfterSeconds: 59,
    });
  });

  it("opens a new fixed window after expiry", () => {
    let now = 0;
    const limiter = new FixedWindowRateLimiter({
      limit: 1,
      windowMs: 1_000,
      now: () => now,
    });

    expect(limiter.consume("client").allowed).toBe(true);
    expect(limiter.consume("client").allowed).toBe(false);
    now = 1_000;
    expect(limiter.consume("client").allowed).toBe(true);
  });

  it("keeps independent client buckets", () => {
    const limiter = new FixedWindowRateLimiter({ limit: 1, windowMs: 60_000 });

    expect(limiter.consume("first").allowed).toBe(true);
    expect(limiter.consume("second").allowed).toBe(true);
    expect(limiter.consume("first").allowed).toBe(false);
  });

  it("removes expired entries from an injected store", () => {
    let now = 0;
    const store = new Map<string, RateLimitEntry>();
    const limiter = new FixedWindowRateLimiter({
      limit: 1,
      windowMs: 1_000,
      now: () => now,
      store,
    });

    limiter.consume("first");
    now = 500;
    limiter.consume("second");
    now = 1_400;
    limiter.consume("third");

    expect(store.has("first")).toBe(false);
    expect(store.has("second")).toBe(true);
    expect(store.has("third")).toBe(true);
  });

  it("validates its configuration", () => {
    expect(() => new FixedWindowRateLimiter({ limit: 0, windowMs: 1_000 })).toThrow();
    expect(() => new FixedWindowRateLimiter({ limit: 1, windowMs: 0 })).toThrow();
  });
});
