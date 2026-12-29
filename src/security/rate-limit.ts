export type RateLimitEntry = {
  windowStartedAt: number;
  count: number;
};

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

type RateLimiterOptions = {
  limit: number;
  windowMs: number;
  now?: () => number;
  store?: Map<string, RateLimitEntry>;
};

export class FixedWindowRateLimiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly now: () => number;
  private readonly store: Map<string, RateLimitEntry>;
  private nextCleanupAt = 0;

  constructor(options: RateLimiterOptions) {
    if (!Number.isInteger(options.limit) || options.limit < 1) {
      throw new Error("Rate limit must be a positive integer.");
    }
    if (!Number.isInteger(options.windowMs) || options.windowMs < 1) {
      throw new Error("Rate limit window must be a positive integer.");
    }

    this.limit = options.limit;
    this.windowMs = options.windowMs;
    this.now = options.now ?? Date.now;
    this.store = options.store ?? new Map();
  }

  consume(key: string): RateLimitResult {
    const now = this.now();
    this.removeExpired(now);
    const current = this.store.get(key);

    if (
      !current ||
      now < current.windowStartedAt ||
      now >= current.windowStartedAt + this.windowMs
    ) {
      this.store.set(key, { windowStartedAt: now, count: 1 });
      return { allowed: true, retryAfterSeconds: 0 };
    }

    if (current.count >= this.limit) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((current.windowStartedAt + this.windowMs - now) / 1000),
        ),
      };
    }

    current.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  }

  private removeExpired(now: number): void {
    if (now < this.nextCleanupAt) return;

    for (const [key, entry] of this.store) {
      if (
        now < entry.windowStartedAt ||
        now >= entry.windowStartedAt + this.windowMs
      ) {
        this.store.delete(key);
      }
    }
    this.nextCleanupAt = now + this.windowMs;
  }
}
