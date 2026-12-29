import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { allowNecessaryConsent } from "./helpers";

function uniqueDocumentationIp() {
  const value = randomUUID().replaceAll("-", "");
  return `2001:db8:${value.slice(0, 4)}:${value.slice(4, 8)}::1`;
}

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

test("limits email login attempts to five per minute and client", async ({ request }) => {
  const headers = { "x-forwarded-for": uniqueDocumentationIp() };
  const statuses: number[] = [];

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await request.post("/api/auth/sign-in/email", {
      headers,
      data: {
        email: "nobody@example.invalid",
        password: "not-the-admin-password",
      },
    });
    statuses.push(response.status());
  }

  expect(statuses).toEqual([401, 401, 401, 401, 401]);
  const limited = await request.post("/api/auth/sign-in/email", {
    headers,
    data: {
      email: "nobody@example.invalid",
      password: "not-the-admin-password",
    },
  });
  expect(limited.status()).toBe(429);
  expect(limited.headers()["retry-after"]).toMatch(/^[1-9][0-9]*$/);
});

test("limits checkout before order processing", async ({ request }) => {
  test.setTimeout(60_000);
  const headers = { "x-forwarded-for": uniqueDocumentationIp() };
  const statuses: number[] = [];

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const response = await request.post("/api/checkout", { headers, data: {} });
    statuses.push(response.status());
  }

  expect(statuses).toEqual(Array(30).fill(400));
  const limited = await request.post("/api/checkout", { headers, data: {} });
  expect(limited.status()).toBe(429);
  expect(limited.headers()["retry-after"]).toMatch(/^[1-9][0-9]*$/);
});

test("limits newsletter subscriptions to five per minute and client", async ({ request }) => {
  const headers = { "x-forwarded-for": uniqueDocumentationIp() };
  const statuses: number[] = [];

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await request.post("/api/newsletter", {
      headers,
      data: { email: "invalid" },
    });
    statuses.push(response.status());
  }

  expect(statuses).toEqual([400, 400, 400, 400, 400]);
  const limited = await request.post("/api/newsletter", {
    headers,
    data: { email: "invalid" },
  });
  expect(limited.status()).toBe(429);
  expect(limited.headers()["retry-after"]).toMatch(/^[1-9][0-9]*$/);
});
