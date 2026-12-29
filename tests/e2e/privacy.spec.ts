import { expect, test } from "@playwright/test";
import { allowNecessaryConsent } from "./helpers";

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
