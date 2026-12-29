import { expect, test } from "@playwright/test";
import { allowNecessaryConsent } from "./helpers";

test.beforeEach(async ({ page }) => {
  await allowNecessaryConsent(page);
});

test("sets security headers and a request-specific script nonce", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();
  const csp = headers["content-security-policy"];

  expect(response.status()).toBe(200);
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("camera=()");
  expect(csp).toContain("script-src 'self' 'nonce-");
  expect(csp).toContain("'strict-dynamic'");
  expect(csp).toContain("connect-src 'self'");
  expect(csp).not.toContain("script-src 'self' 'unsafe-inline'");

  const html = await response.text();
  expect(html).toMatch(/<script[^>]+nonce="[A-Za-z0-9_-]+"/);
});
