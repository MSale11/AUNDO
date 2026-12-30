import { expect, test } from "@playwright/test";
import { allowNecessaryConsent } from "./helpers";

test.beforeEach(async ({ page }) => {
  await allowNecessaryConsent(page);
});

test("shows the landing page and merchant assortment", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: "Deine Heimat. Online bestellt. CO2-neutral geliefert.",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("heading", { name: "Backstube am Urban", exact: true })
      .first(),
  ).toBeVisible();

  await page.goto("/haendler/backstube-am-urban");

  await expect(
    page.getByRole("heading", { name: "Backstube am Urban", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Gründungspartner", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Bauernbrot", exact: true }),
  ).toBeVisible();
});

test("uses shared illustrations and accessible cart progress", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByTestId("hero-illustration")).toBeVisible();
  await expect(page.getByTestId("brand-mark").first()).toBeVisible();
  await expect(page.getByTestId("merchant-illustration").first()).toBeVisible();
  await expect(page.getByTestId("product-illustration").first()).toBeVisible();

  await page.goto("/warenkorb");
  await expect(
    page.getByRole("progressbar", { name: /Mindestbestellwert/ }),
  ).toBeVisible();
});

test("filters products and calculates the cart after quantity changes", async ({
  page,
}) => {
  await page.goto("/produkte");

  const filter = page.getByRole("navigation", { name: "Nach Händler filtern" });
  await filter
    .getByRole("link", { name: "Backstube am Urban", exact: true })
    .click();

  await expect(page).toHaveURL(/[?&]haendler=backstube-am-urban/);
  await expect(
    page.getByRole("heading", { name: "Bauernbrot", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Rindfleisch", exact: true }),
  ).toHaveCount(0);

  await page
    .getByRole("button", { name: "Bauernbrot in den Warenkorb", exact: true })
    .click();
  await page.goto("/warenkorb");

  await expect(
    page.getByRole("heading", { name: "Bauernbrot", exact: true }),
  ).toBeVisible();

  const increase = page.getByRole("button", {
    name: "Menge von Bauernbrot erhöhen",
    exact: true,
  });

  for (let index = 0; index < 6; index += 1) {
    await increase.click();
  }

  await expect(page.locator('span[aria-label="Menge: 7"]')).toBeVisible();
  await expect(
    page.getByText("Mindestbestellwert erreicht.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("progressbar", { name: /Mindestbestellwert/ }),
  ).toHaveAttribute("aria-valuenow", "100");
  const increaseBox = await increase.boundingBox();
  expect(increaseBox).not.toBeNull();
  expect(increaseBox!.width).toBeGreaterThanOrEqual(44);
  expect(increaseBox!.height).toBeGreaterThanOrEqual(44);
  await expect(page.getByText(/36,49/)).toBeVisible();
  const deliveryWindow = page.getByTestId("delivery-window");
  await expect(deliveryWindow.getByText(/Deine Lieferung:/)).toBeVisible();
  await expect(deliveryWindow.getByText(/12–20 Uhr/)).toBeVisible();

  await page.reload();
  await expect(page.locator('span[aria-label="Menge: 7"]')).toBeVisible();
});

test("keeps products from multiple merchants in one cart", async ({ page }) => {
  await page.goto("/produkte?haendler=backstube-am-urban");
  await page
    .getByRole("button", { name: "Bauernbrot in den Warenkorb", exact: true })
    .click();

  await page.goto("/produkte?haendler=hofladen-perlesreut");
  await page
    .getByRole("button", { name: "Frische Eier in den Warenkorb", exact: true })
    .click();

  await page.goto("/warenkorb");

  await expect(
    page.getByRole("link", { name: "Backstube am Urban", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Hofladen Perlesreut", exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/13,69/)).toBeVisible();
});

test("shows the delivery window even with an empty cart", async ({ page }) => {
  await page.goto("/warenkorb");

  await expect(
    page.getByRole("heading", { name: "Dein Warenkorb ist leer", exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/Deine Lieferung:/)).toBeVisible();
  await expect(page.getByText(/Bestellschluss:/)).toBeVisible();
});

test("keeps central shop pages within a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/produkte?haendler=backstube-am-urban");
  const addButton = page.getByRole("button", {
    name: "Bauernbrot in den Warenkorb",
    exact: true,
  });
  for (let index = 0; index < 7; index += 1) await addButton.click();

  for (const path of [
    "/",
    "/produkte",
    "/haendler/backstube-am-urban",
    "/warenkorb",
    "/kasse",
    "/newsletter",
    "/impressum",
    "/datenschutz",
    "/agb",
  ]) {
    await page.goto(path);
    const dimensions = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
    }));
    expect(dimensions.content, `Horizontal overflow on ${path}`).toBeLessThanOrEqual(
      dimensions.viewport,
    );

    if (path === "/kasse") {
      await expect(
        page.getByRole("button", { name: "Zahlungspflichtig bestellen", exact: true }),
      ).toBeVisible();
    }
  }
});
