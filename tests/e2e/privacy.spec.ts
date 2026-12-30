import { expect, test } from "@playwright/test";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { NewsletterStatus, PrismaClient } from "@prisma/client";
import { allowNecessaryConsent } from "./helpers";

const prisma = new PrismaClient();

test.afterAll(async () => {
  await prisma.$disconnect();
});

test("blocks optional services until consent and persists the necessary choice", async ({ page }) => {
  const externalRequests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (["http:", "https:"].includes(url.protocol) && url.hostname !== "127.0.0.1") {
      externalRequests.push(request.url());
    }
  });

  await page.goto("/");
  await expect(page.getByTestId("consent-banner")).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Cookies und externe Dienste" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(externalRequests).toEqual([]);

  await page.getByRole("button", { name: "Nur notwendige", exact: true }).click();
  await expect(page.getByTestId("consent-banner")).toHaveCount(0);
  const stored = await page.evaluate(() => window.localStorage.getItem("sales-fce-consent-v1"));
  expect(JSON.parse(stored!)).toMatchObject({ version: 1, choice: "necessary" });

  await page.reload();
  await expect(page.getByTestId("consent-banner")).toHaveCount(0);
  expect(externalRequests).toEqual([]);
});

test("stores the all-accepted choice", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Alle akzeptieren", exact: true }).click();
  await expect(page.getByTestId("consent-banner")).toHaveCount(0);

  const stored = await page.evaluate(() => window.localStorage.getItem("sales-fce-consent-v1"));
  expect(JSON.parse(stored!)).toMatchObject({ version: 1, choice: "all" });
});

test("renders legal templates with explicit review markers", async ({ page }) => {
  await allowNecessaryConsent(page);
  const pages = [
    ["/impressum", "Impressum"],
    ["/datenschutz", "Datenschutzerklärung"],
    ["/agb", "Allgemeine Geschäftsbedingungen"],
  ] as const;

  for (const [path, heading] of pages) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    await expect(page.locator("body")).toContainText("[PRÜFEN DURCH ANWALT]");
    await expect(page.getByTestId("consent-banner")).toHaveCount(0);
  }
});

test("completes newsletter double opt-in with a hashed single-use token", async ({ page }) => {
  await allowNecessaryConsent(page);
  const email = `newsletter-${randomUUID()}@example.invalid`;
  await page.goto("/newsletter");
  await page.getByLabel("E-Mail-Adresse", { exact: true }).fill(email);
  await page.getByRole("button", { name: "Newsletter anmelden", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Bestätigungslink");

  const pending = await prisma.newsletterSubscriber.findUniqueOrThrow({
    where: { email },
  });
  expect(pending.status).toBe(NewsletterStatus.PENDING);
  expect(pending.tokenHash).toMatch(/^[0-9a-f]{64}$/);
  expect(pending.tokenExpiresAt!.getTime()).toBeGreaterThan(Date.now());

  const outbox = process.env.MOCK_MAIL_OUTBOX_PATH;
  if (!outbox) throw new Error("MOCK_MAIL_OUTBOX_PATH is required for this test.");
  const messages = (await readFile(outbox, "utf8"))
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line) as { to: string; text: string });
  const message = messages.find((candidate) => candidate.to === email);
  expect(message).toBeDefined();
  const confirmationUrl = message!.text
    .split("\n")
    .find((line) => line.includes("/newsletter/bestaetigen?token="));
  expect(confirmationUrl).toBeTruthy();

  await page.goto(confirmationUrl!);
  await expect(page.getByRole("heading", { name: "Newsletter-Anmeldung bestätigt", exact: true })).toBeVisible();
  const confirmed = await prisma.newsletterSubscriber.findUniqueOrThrow({
    where: { email },
  });
  expect(confirmed.status).toBe(NewsletterStatus.CONFIRMED);
  expect(confirmed.confirmedAt).not.toBeNull();
  expect(confirmed.tokenHash).toBeNull();
  expect(confirmed.tokenExpiresAt).toBeNull();

  await page.goto(confirmationUrl!);
  await expect(page.getByRole("heading", { name: "Bestätigungslink ungültig", exact: true })).toBeVisible();
});

test("rejects an expired newsletter token", async ({ page }) => {
  await allowNecessaryConsent(page);
  const email = `expired-${randomUUID()}@example.invalid`;
  const token = randomBytes(32).toString("base64url");
  await prisma.newsletterSubscriber.create({
    data: {
      email,
      status: NewsletterStatus.PENDING,
      tokenHash: createHash("sha256").update(token).digest("hex"),
      tokenExpiresAt: new Date(Date.now() - 1000),
    },
  });

  await page.goto(`/newsletter/bestaetigen?token=${encodeURIComponent(token)}`);
  await expect(page.getByRole("heading", { name: "Bestätigungslink ungültig", exact: true })).toBeVisible();
  expect((await prisma.newsletterSubscriber.findUniqueOrThrow({ where: { email } })).status).toBe(
    NewsletterStatus.PENDING,
  );
});
