import { getClientIp, getTrustedProxies } from "./client-ip";
import { FixedWindowRateLimiter } from "./rate-limit";

const globalForRateLimits = globalThis as unknown as {
  salesFceRateLimiters: Map<string, FixedWindowRateLimiter> | undefined;
};
const limiters = globalForRateLimits.salesFceRateLimiters ?? new Map();
globalForRateLimits.salesFceRateLimiters = limiters;

function getLimiter(
  name: string,
  limit: number,
  windowMs: number,
): FixedWindowRateLimiter {
  const existing = limiters.get(name);
  if (existing) return existing;

  const created = new FixedWindowRateLimiter({ limit, windowMs });
  limiters.set(name, created);
  return created;
}

export const checkoutRateLimiter = getLimiter("checkout", 30, 60_000);
export const newsletterRateLimiter = getLimiter("newsletter", 5, 60_000);

export function enforceRateLimit(
  request: Request,
  limiter: FixedWindowRateLimiter,
  trustedProxies = getTrustedProxies(),
): Response | null {
  const clientIp = getClientIp(request.headers, trustedProxies) ?? "unknown";
  const result = limiter.consume(clientIp);

  if (result.allowed) return null;

  return Response.json(
    {
      error: "Zu viele Anfragen. Bitte versuche es später erneut.",
      code: "RATE_LIMITED",
    },
    {
      status: 429,
      headers: { "Retry-After": String(result.retryAfterSeconds) },
    },
  );
}
