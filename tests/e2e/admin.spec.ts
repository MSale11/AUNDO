import { randomUUID } from "node:crypto";
import { BillingStatus, OrderStatus, PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { allowNecessaryConsent } from "./helpers";

const prisma = new PrismaClient();

test.beforeEach(async ({ page }) => {
  await allowNecessaryConsent(page);
});
const adminEmail = process.env.ADMIN_EMAIL || "ci-admin@example.invalid";
const adminPassword = process.env.ADMIN_PASSWORD || "ci-admin-password-2026";
const configDefaults = {
  "shop.minimumOrderValueCents": 3000,
  "shop.deliveryFeeCents": 499,
  "shop.freeDeliveryFromCents": 8000,
  "shop.currency": "EUR",
  "commission.standardPercent": 15,
  "commission.minimumPercent": 12,
  "commission.loyaltyDiscountPerFullYear": 1,
  "delivery.startHour": 12,
  "delivery.endHour": 20,
  "delivery.cutoffTime": "23:59",
};

async function restoreConfig() {
  await prisma.$transaction(
    Object.entries(configDefaults).map(([key, value]) =>
      prisma.config.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      }),
    ),
  );
}

test.afterEach(async () => {
  await restoreConfig();
});

test.afterAll(async () => {
  await prisma.$disconnect();
});

async function login(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("E-Mail-Adresse", { exact: true }).fill(adminEmail);
  await page.getByLabel("Passwort", { exact: true }).fill(adminPassword);
  await page.getByRole("button", { name: "Anmelden", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Admin-Übersicht", exact: true })).toBeVisible();
}

async function addProduct(page: Page, merchantSlug: string, productName: string, quantity: number) {
  await page.goto(`/produkte?haendler=${merchantSlug}`);
  const addButton = page.getByRole("button", { name: `${productName} in den Warenkorb`, exact: true });
  for (let index = 0; index < quantity; index += 1) await addButton.click();
}

test("protects admin pages and export routes", async ({ page, request }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login\?reason=access$/);
  await expect(page.getByRole("heading", { name: "Admin-Anmeldung", exact: true })).toBeVisible();

  const response = await request.get("/admin/abrechnung/csv?merchantId=missing&month=2027-01");
  expect(response.status()).toBe(403);
  const signUp = await request.post("/api/auth/sign-up/email", {
    data: {
      name: "Unerlaubt",
      email: "unerlaubt@example.invalid",
      password: "not-allowed-password",
    },
  });
  expect(signUp.status()).toBe(400);
});

test("applies saved configuration to the shop cart", async ({ page }) => {
  await login(page);
  await page.goto("/admin/einstellungen");
  await page.getByLabel("Liefergebühr in €", { exact: true }).fill("2.50");
  await page.getByLabel("Bestell-Cutoff (Europe/Berlin)", { exact: true }).fill("22:45");
  await page.getByRole("button", { name: "Einstellungen speichern", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/einstellungen\?saved=1$/);
  await page.goto("/");
  await expect(page.locator("main")).toContainText("22:45 Uhr");

  await addProduct(page, "backstube-am-urban", "Bauernbrot", 7);
  await page.goto("/warenkorb");
  const summary = page.locator("aside");
  await expect(summary).toContainText("2,50 €");
  await expect(summary).toContainText("34,00 €");
});

test("manages catalog, picking lists and paid-only monthly billing", async ({ page, request }) => {
  test.setTimeout(120_000);
  await login(page);
  const suffix = randomUUID().slice(0, 8);
  const merchantName = `E2E Hof ${suffix}`;
  const merchantSlug = `e2e-hof-${suffix}`;
  const productName = `E2E Brot ${suffix}`;
  const productSlug = `e2e-brot-${suffix}`;

  await page.goto("/admin/haendler/neu");
  await page.getByLabel("Name", { exact: true }).fill(merchantName);
  await page.getByLabel("Slug", { exact: true }).fill(merchantSlug);
  await page.getByLabel("Story", { exact: true }).fill("Ein temporärer E2E-Händler.");
  await page.getByLabel("E-Mail-Adresse", { exact: true }).fill(`${merchantSlug}@example.invalid`);
  await page.getByLabel("Telefon", { exact: true }).fill("+49 8551 000000");
  await page.getByLabel("Straße und Hausnummer", { exact: true }).fill("Test-Weg 1");
  await page.getByLabel("Postleitzahl", { exact: true }).fill("94078");
  await page.getByLabel("Ort", { exact: true }).fill("Freyung");
  await page.getByLabel("Partner seit", { exact: true }).fill("2027-01-01");
  await page.getByLabel("Provisionssatz in %", { exact: true }).fill("15");
  await page.getByRole("button", { name: "Händler speichern", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/haendler\?saved=1$/);
  await expect(page.locator("tbody")).toContainText(merchantName);

  const merchant = await prisma.merchant.findUniqueOrThrow({ where: { slug: merchantSlug } });
  await page.goto(`/admin/haendler/${merchant.id}`);
  await page.getByLabel("Telefon", { exact: true }).fill("+49 8551 111111");
  await page.getByRole("button", { name: "Händler speichern", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/admin/haendler/${merchant.id}\\?saved=1$`));
  expect((await prisma.merchant.findUniqueOrThrow({ where: { id: merchant.id } })).phone).toBe("+49 8551 111111");

  await page.goto("/admin/produkte/neu");
  await page.getByLabel("Händler", { exact: true }).selectOption(merchant.id);
  await page.getByLabel("Kategorie", { exact: true }).selectOption({ label: "Backwaren" });
  await page.getByLabel("Produktname", { exact: true }).fill(productName);
  await page.getByLabel("Slug", { exact: true }).fill(productSlug);
  await page.getByLabel("Beschreibung", { exact: true }).fill("Ein temporäres E2E-Produkt.");
  await page.getByLabel("Preis in Cent", { exact: true }).fill("1000");
  await page.getByLabel("Einheit", { exact: true }).fill("Laib");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
  await page.getByLabel(/Neues Produktbild/).setInputFiles({ name: "brot.png", mimeType: "image/png", buffer: png });
  await page.getByRole("button", { name: "Produkt speichern", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/produkte\?saved=1$/);
  await expect(page.locator("tbody")).toContainText(productName);

  const product = await prisma.product.findUniqueOrThrow({
    where: { merchantId_slug: { merchantId: merchant.id, slug: productSlug } },
  });
  expect(product.imageUrl).toMatch(/^\/uploads\/[0-9a-f-]{36}\.png$/);
  const imageResponse = await request.get(product.imageUrl!);
  expect(imageResponse.status()).toBe(200);
  expect(imageResponse.headers()["content-type"]).toBe("image/png");
  expect(await imageResponse.body()).toEqual(png);

  await page.goto(`/admin/produkte/${product.id}`);
  await page.getByLabel("Preis in Cent", { exact: true }).fill("1100");
  await page.getByRole("button", { name: "Produkt speichern", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/admin/produkte/${product.id}\\?saved=1$`));
  expect((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).priceCents).toBe(1100);

  await page.goto("/admin/produkte");
  let productRow = page.locator("tbody tr", { hasText: productName });
  await productRow.getByRole("button", { name: "Deaktivieren", exact: true }).click();
  await expect(productRow.locator("td").nth(4)).toHaveText("Inaktiv");
  await expect.poll(async () =>
    (await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).isActive,
  ).toBe(false);
  productRow = page.locator("tbody tr", { hasText: productName });
  await productRow.getByRole("button", { name: "Aktivieren", exact: true }).click();
  await expect(productRow.locator("td").nth(4)).toHaveText("Aktiv");
  await expect.poll(async () =>
    (await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).isActive,
  ).toBe(true);

  await addProduct(page, merchantSlug, productName, 3);
  await page.goto("/kasse");
  const customerEmail = `${merchantSlug}@example.invalid`;
  await page.getByLabel("Vorname", { exact: true }).fill("Erika");
  await page.getByLabel("Nachname", { exact: true }).fill("Mustermann");
  await page.getByLabel("E-Mail-Adresse", { exact: true }).fill(customerEmail);
  await page.getByLabel("Straße und Hausnummer", { exact: true }).fill("Demo-Weg 1");
  await page.getByLabel("Postleitzahl", { exact: true }).fill("94078");
  await page.getByLabel("Ort", { exact: true }).fill("Freyung");
  await page.getByLabel("Ich bestätige das Lieferfenster.", { exact: true }).check();
  await page.getByLabel("Kreditkarte", { exact: true }).check();
  await page.getByRole("button", { name: "Zahlungspflichtig bestellen", exact: true }).click();
  await expect(page).toHaveURL(/\/mock-payment\/tr_mock_/);
  await page.getByRole("button", { name: "Zahlung erfolgreich", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Zahlung erfolgreich", exact: true })).toBeVisible();

  const paidOrder = await prisma.order.findFirstOrThrow({
    where: { email: customerEmail, status: OrderStatus.PAID },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  expect(paidOrder.subtotalCents).toBe(3300);
  expect(paidOrder.deliveryFeeCents).toBe(499);

  const acceptedOrder = await prisma.order.create({
    data: {
      orderNumber: `SF-ACCEPTED-${suffix}`,
      customerId: paidOrder.customerId,
      tourdayId: paidOrder.tourdayId,
      status: OrderStatus.ACCEPTED,
      subtotalCents: paidOrder.subtotalCents,
      deliveryFeeCents: paidOrder.deliveryFeeCents,
      totalCents: paidOrder.totalCents,
      currency: paidOrder.currency,
      customerName: paidOrder.customerName,
      email: paidOrder.email,
      phone: paidOrder.phone,
      street: paidOrder.street,
      postalCode: paidOrder.postalCode,
      city: paidOrder.city,
      country: paidOrder.country,
      paymentProvider: "mock",
      paymentMethod: "klarna",
      items: {
        create: paidOrder.items.map((item) => ({
          merchantId: item.merchantId,
          productId: item.productId,
          productName: item.productName,
          unit: item.unit,
          unitPriceCents: item.unitPriceCents,
          quantity: item.quantity,
          totalCents: item.totalCents,
        })),
      },
    },
  });

  await page.goto(`/admin/bestellungen/${paidOrder.tourdayId}/${merchant.id}`);
  await expect(page.getByRole("heading", { name: merchantName, exact: true })).toBeVisible();
  await expect(page.locator("tbody tr", { hasText: productName }).first()).toContainText("6");
  await expect(page.locator("article")).toContainText(paidOrder.orderNumber);
  await expect(page.locator("article")).toContainText(acceptedOrder.orderNumber);
  const pickingResponse = await page.request.get(`/admin/bestellungen/${paidOrder.tourdayId}/${merchant.id}/csv`);
  expect(pickingResponse.status()).toBe(200);
  const pickingCsv = await pickingResponse.text();
  expect(pickingCsv).toContain(paidOrder.orderNumber);
  expect(pickingCsv).toContain(acceptedOrder.orderNumber);

  const tourday = await prisma.tourday.findUniqueOrThrow({ where: { id: paidOrder.tourdayId } });
  const billingMonth = tourday.deliveryDate.toISOString().slice(0, 7);
  await page.goto("/admin/abrechnung");
  await page.getByLabel("Händler", { exact: true }).selectOption(merchant.id);
  await page.getByLabel("Abrechnungsmonat", { exact: true }).fill(billingMonth);
  await page.getByRole("button", { name: "Vorschau", exact: true }).click();
  const billingPreview = page.getByTestId("billing-preview");
  await expect(billingPreview).toContainText("1 bezahlte Bestellungen");
  await expect(billingPreview).toContainText("33,00 €");
  await expect(billingPreview).toContainText("15,00 %");
  await expect(billingPreview).toContainText("4,95 €");
  await expect(billingPreview).toContainText("28,05 €");

  const billingResponse = await page.request.get(`/admin/abrechnung/csv?merchantId=${merchant.id}&month=${billingMonth}`);
  expect(billingResponse.status()).toBe(200);
  const billingCsv = await billingResponse.text();
  expect(billingCsv).toContain(`"${merchantName}";"${billingMonth}";"1";"33,00";"15,00";"4,95";"28,05"`);
  const storedBilling = await prisma.merchantBilling.findUniqueOrThrow({
    where: {
      merchantId_month: {
        merchantId: merchant.id,
        month: new Date(`${billingMonth}-01T00:00:00.000Z`),
      },
    },
  });
  expect(storedBilling.status).toBe(BillingStatus.DRAFT);
  expect(storedBilling.revenueCents).toBe(3300);
  expect(storedBilling.payoutCents).toBe(2805);

  await prisma.merchantBilling.update({
    where: { id: storedBilling.id },
    data: { status: BillingStatus.FINALIZED },
  });
  const finalizedResponse = await page.request.get(`/admin/abrechnung/csv?merchantId=${merchant.id}&month=${billingMonth}`);
  expect(finalizedResponse.status()).toBe(409);
});
