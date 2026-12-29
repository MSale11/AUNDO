import { randomUUID } from "node:crypto";
import {
  ConfirmationEmailStatus,
  OrderStatus,
  PrismaClient,
} from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { allowNecessaryConsent } from "./helpers";

const prisma = new PrismaClient();

test.beforeEach(async ({ page }) => {
  await allowNecessaryConsent(page);
});

test.afterAll(async () => {
  await prisma.$disconnect();
});

async function addBauernbrot(page: Page, quantity = 7) {
  await page.goto("/produkte?haendler=backstube-am-urban");
  const addButton = page.getByRole("button", {
    name: "Bauernbrot in den Warenkorb",
    exact: true,
  });

  for (let index = 0; index < quantity; index += 1) {
    await addButton.click();
  }
}

async function fillCheckout(
  page: Page,
  method: "Kreditkarte" | "Klarna (Später zahlen)" = "Kreditkarte",
) {
  await page.goto("/kasse");
  await page.getByLabel("Vorname", { exact: true }).fill("Erika");
  await page.getByLabel("Nachname", { exact: true }).fill("Mustermann");
  await page
    .getByLabel("E-Mail-Adresse", { exact: true })
    .fill("erika@example.invalid");
  await page.getByLabel("Telefon (optional)", { exact: true }).fill("+49 8551 123456");
  await page
    .getByLabel("Straße und Hausnummer", { exact: true })
    .fill("Demo-Weg 1");
  await page.getByLabel("Postleitzahl", { exact: true }).fill("94078");
  await page.getByLabel("Ort", { exact: true }).fill("Freyung");
  await page
    .getByLabel("Ich bestätige das Lieferfenster.", { exact: true })
    .check();
  await page.getByLabel(method, { exact: true }).check();

  const submit = page.getByRole("button", {
    name: "Zahlungspflichtig bestellen",
    exact: true,
  });
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(page).toHaveURL(/\/mock-payment\/tr_mock_/);
}

function currentOrderNumber(page: Page): string {
  const orderNumber = new URL(page.url()).searchParams.get("orderNumber");

  if (!orderNumber) {
    throw new Error("Order number is missing from the current URL.");
  }

  return orderNumber;
}

async function getTourDate(page: Page): Promise<string> {
  await page.goto("/kasse");
  const tourDate = await page.locator('input[name="tourDate"]').getAttribute("value");
  if (!tourDate) throw new Error("Tour date is missing from the checkout page.");
  return tourDate;
}

function apiCheckout(
  productId: string,
  quantity: number,
  tourDate: string,
  checkoutKey: string,
  email: string,
) {
  return {
    customer: {
      firstName: "Erika",
      lastName: "Mustermann",
      email,
      phone: null,
      street: "Demo-Weg 1",
      postalCode: "94078",
      city: "Freyung",
      country: "DE",
    },
    items: [{ productId, quantity }],
    method: "creditcard" as const,
    tourDate,
    deliveryConfirmed: true as const,
    checkoutKey,
  };
}

test("completes a card purchase and ignores a duplicate webhook", async ({
  page,
}) => {
  await addBauernbrot(page);
  await fillCheckout(page);
  const returnResponsePromise = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/checkout/return" &&
      response.request().method() === "GET",
  );
  await page
    .getByRole("button", { name: "Zahlung erfolgreich", exact: true })
    .click();
  const returnResponse = await returnResponsePromise;

  await expect(page).toHaveURL(/\/checkout\/return\?orderNumber=/);
  await expect(
    page.getByRole("heading", { name: "Zahlung erfolgreich", exact: true }),
  ).toBeVisible();

  const cleanupNonce = await page
    .locator("script#clear-cart-after-payment")
    .evaluate((script: HTMLScriptElement) => script.nonce);
  if (!cleanupNonce) throw new Error("Cart cleanup nonce is missing.");
  expect(returnResponse.headers()["content-security-policy"]).toContain(
    `'nonce-${cleanupNonce}'`,
  );

  const orderNumber = currentOrderNumber(page);
  const order = await prisma.order.findUniqueOrThrow({
    where: { orderNumber },
    include: { items: true, confirmationEmail: true },
  });

  expect(order.status).toBe(OrderStatus.PAID);
  expect(order.totalCents).toBe(3649);
  expect(order.items).toHaveLength(1);
  expect(order.items[0].quantity).toBe(7);
  expect(order.confirmationEmail?.status).toBe(ConfirmationEmailStatus.SENT);
  expect(order.confirmationEmail?.attempts).toBe(1);

  const duplicate = await page.request.post("/api/webhooks/mollie", {
    form: { id: order.paymentReference! },
  });
  expect(duplicate.ok()).toBeTruthy();

  const afterDuplicate = await prisma.orderConfirmationEmail.findUniqueOrThrow({
    where: { orderId: order.id },
  });
  expect(afterDuplicate.attempts).toBe(1);
  expect(afterDuplicate.status).toBe(ConfirmationEmailStatus.SENT);

  await page.goto("/warenkorb");
  await expect(
    page.getByRole("heading", { name: "Dein Warenkorb ist leer", exact: true }),
  ).toBeVisible();
});

test("accepts a Klarna authorization and sends one confirmation", async ({
  page,
}) => {
  await addBauernbrot(page);
  await fillCheckout(page, "Klarna (Später zahlen)");
  await page
    .getByRole("button", { name: "Zahlung erfolgreich", exact: true })
    .click();

  await expect(page).toHaveURL(/\/checkout\/return\?orderNumber=/);
  await expect(
    page.getByRole("heading", { name: "Bestellung angenommen", exact: true }),
  ).toBeVisible();

  const order = await prisma.order.findUniqueOrThrow({
    where: { orderNumber: currentOrderNumber(page) },
    include: { confirmationEmail: true },
  });
  expect(order.status).toBe(OrderStatus.ACCEPTED);
  expect(order.paymentMethod).toBe("klarna");
  expect(order.confirmationEmail?.status).toBe(ConfirmationEmailStatus.SENT);
  expect(order.confirmationEmail?.attempts).toBe(1);
});

test("keeps the cart and sends no confirmation after cancellation", async ({
  page,
}) => {
  await addBauernbrot(page);
  await fillCheckout(page);
  await page
    .getByRole("button", { name: "Zahlung abbrechen", exact: true })
    .click();

  await expect(page).toHaveURL(/\/checkout\/return\?orderNumber=/);
  await expect(
    page.getByRole("heading", { name: "Zahlung abgebrochen", exact: true }),
  ).toBeVisible();

  const order = await prisma.order.findUniqueOrThrow({
    where: { orderNumber: currentOrderNumber(page) },
    include: { confirmationEmail: true },
  });
  expect(order.status).toBe(OrderStatus.CANCELLED);
  expect(order.confirmationEmail).toBeNull();

  await page.goto("/warenkorb");
  await expect(
    page.getByRole("heading", { name: "Bauernbrot", exact: true }),
  ).toBeVisible();
});

test("recalculates prices on the server instead of trusting the browser", async ({
  page,
  request,
}) => {
  const product = await prisma.product.findFirstOrThrow({
    where: { slug: "bauernbrot" },
  });
  await page.goto("/kasse");
  const tourDate = await page
    .locator('input[name="tourDate"]')
    .getAttribute("value");

  expect(tourDate).toBeTruthy();

  const response = await request.post("/api/checkout", {
    data: {
      customer: {
        firstName: "Erika",
        lastName: "Mustermann",
        email: "preis@example.invalid",
        phone: null,
        street: "Demo-Weg 1",
        postalCode: "94078",
        city: "Freyung",
        country: "DE",
      },
      items: [{ productId: product.id, quantity: 7, priceCents: 1 }],
      method: "creditcard",
      tourDate,
      deliveryConfirmed: true,
      checkoutKey: randomUUID(),
    },
  });

  expect(response.status()).toBe(201);
  const result = (await response.json()) as { orderNumber: string };
  const order = await prisma.order.findUniqueOrThrow({
    where: { orderNumber: result.orderNumber },
  });

  expect(order.subtotalCents).toBe(3150);
  expect(order.deliveryFeeCents).toBe(499);
  expect(order.totalCents).toBe(3649);
});

test("completes one paid order with products from multiple merchants", async ({
  page,
}) => {
  await addBauernbrot(page);
  await page.goto("/produkte?haendler=hofladen-perlesreut");
  const addEggs = page.getByRole("button", {
    name: "Frische Eier in den Warenkorb",
    exact: true,
  });
  await addEggs.click();
  await addEggs.click();
  await fillCheckout(page);
  await page
    .getByRole("button", { name: "Zahlung erfolgreich", exact: true })
    .click();

  await expect(
    page.getByRole("heading", { name: "Zahlung erfolgreich", exact: true }),
  ).toBeVisible();
  const order = await prisma.order.findUniqueOrThrow({
    where: { orderNumber: currentOrderNumber(page) },
    include: { items: true, confirmationEmail: true },
  });

  expect(order.status).toBe(OrderStatus.PAID);
  expect(order.subtotalCents).toBe(3990);
  expect(order.deliveryFeeCents).toBe(499);
  expect(order.totalCents).toBe(4489);
  expect(order.items).toHaveLength(2);
  expect(new Set(order.items.map((item) => item.merchantId)).size).toBe(2);
  expect(order.confirmationEmail?.status).toBe(ConfirmationEmailStatus.SENT);
});

test("enforces the minimum order and free delivery threshold on the server", async ({
  page,
  request,
}) => {
  const product = await prisma.product.findFirstOrThrow({
    where: { slug: "bauernbrot" },
  });
  const tourDate = await getTourDate(page);
  const belowMinimumKey = randomUUID();
  const belowMinimum = await request.post("/api/checkout", {
    data: apiCheckout(
      product.id,
      1,
      tourDate,
      belowMinimumKey,
      "minimum@example.invalid",
    ),
  });

  expect(belowMinimum.status()).toBe(409);
  expect(await belowMinimum.json()).toMatchObject({
    code: "MINIMUM_ORDER_VALUE_NOT_MET",
  });
  expect(
    await prisma.order.findUnique({ where: { checkoutKey: belowMinimumKey } }),
  ).toBeNull();

  const freeDeliveryKey = randomUUID();
  const freeDelivery = await request.post("/api/checkout", {
    data: apiCheckout(
      product.id,
      18,
      tourDate,
      freeDeliveryKey,
      "free-delivery@example.invalid",
    ),
  });

  expect(freeDelivery.status()).toBe(201);
  const result = (await freeDelivery.json()) as { orderNumber: string };
  const order = await prisma.order.findUniqueOrThrow({
    where: { orderNumber: result.orderNumber },
  });
  expect(order.subtotalCents).toBe(8100);
  expect(order.deliveryFeeCents).toBe(0);
  expect(order.totalCents).toBe(8100);
});

test("reuses an idempotent checkout and rejects a changed fingerprint", async ({
  page,
  request,
}) => {
  const product = await prisma.product.findFirstOrThrow({
    where: { slug: "bauernbrot" },
  });
  const tourDate = await getTourDate(page);
  const checkoutKey = randomUUID();
  const data = apiCheckout(
    product.id,
    7,
    tourDate,
    checkoutKey,
    "idempotent@example.invalid",
  );
  const first = await request.post("/api/checkout", { data });

  expect(first.status()).toBe(201);
  const firstResult = (await first.json()) as {
    orderNumber: string;
    created: boolean;
  };
  expect(firstResult.created).toBe(true);

  const repeated = await request.post("/api/checkout", { data });
  expect(repeated.status()).toBe(200);
  expect(await repeated.json()).toMatchObject({
    orderNumber: firstResult.orderNumber,
    created: false,
  });
  expect(await prisma.order.count({ where: { checkoutKey } })).toBe(1);

  const changed = await request.post("/api/checkout", {
    data: { ...data, items: [{ productId: product.id, quantity: 8 }] },
  });
  expect(changed.status()).toBe(409);
  expect(await changed.json()).toMatchObject({ code: "CHECKOUT_KEY_CONFLICT" });
  expect(await prisma.order.count({ where: { checkoutKey } })).toBe(1);
});
