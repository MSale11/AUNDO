import type { Page } from "@playwright/test";

export async function allowNecessaryConsent(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "sales-fce-consent-v1",
      JSON.stringify({
        version: 1,
        choice: "necessary",
        updatedAt: "2027-01-01T00:00:00.000Z",
      }),
    );
  });
}
