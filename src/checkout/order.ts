import { randomBytes } from "node:crypto";
import {
  OrderStatus,
  Prisma,
  TourdayStatus,
} from "@prisma/client";
import { calculateCartTotals } from "@/commerce/cart";
import { getNextDeliveryWindow } from "@/commerce/delivery";
import { loadDeliveryConfig } from "@/config/delivery";
import { loadShopConfig } from "@/config/shop";
import { prisma } from "@/lib/prisma";
import {
  getAppUrl,
  getPaymentProviderName,
} from "@/payments/config";
import { getPaymentProvider } from "@/payments/provider";
import { isConfirmationOrderStatus, mapPaymentStatus } from "@/payments/status";
import {
  PaymentProcessingError,
  type CreatePaymentInput,
  type PaymentLine,
  type PaymentMethod,
} from "@/payments/types";
import { assertPaymentMatchesOrder } from "@/payments/verify";
import {
  CheckoutValidationError,
  fingerprintCheckoutInput,
  type CheckoutInput,
} from "./validation";

export type CheckoutOrder = Prisma.OrderGetPayload<{
  include: { items: true; customer: true; tourday: true };
}>;

export type CheckoutResult = {
  checkoutUrl: string;
  orderNumber: string;
  created: boolean;
};

const orderInclude = {
  items: true,
  customer: true,
  tourday: true,
} satisfies Prisma.OrderInclude;

function getReturnUrl(orderNumber: string, appUrl: string): string {
  return `${appUrl}/checkout/return?orderNumber=${encodeURIComponent(orderNumber)}`;
}

function generateOrderNumber(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = randomBytes(4).toString("hex").toUpperCase();
  return `SF-${date}-${suffix}`;
}

function toPaymentLines(order: CheckoutOrder): PaymentLine[] {
  const lines = order.items.map((item) => ({
    description: item.productName,
    quantity: item.quantity,
    quantityUnit: item.unit,
    unitPriceCents: item.unitPriceCents,
    totalCents: item.totalCents,
  }));

  if (order.deliveryFeeCents > 0) {
    lines.push({
      description: "Liefergebühr",
      quantity: 1,
      quantityUnit: "Stück",
      unitPriceCents: order.deliveryFeeCents,
      totalCents: order.deliveryFeeCents,
    });
  }

  return lines;
}

function toCreatePaymentInput(
  order: CheckoutOrder,
  appUrl: string,
): CreatePaymentInput {
  if (
    !order.checkoutKey ||
    (order.paymentMethod !== "creditcard" && order.paymentMethod !== "klarna")
  ) {
    throw new PaymentProcessingError("ORDER_NOT_READY", 409);
  }

  const method: PaymentMethod = order.paymentMethod;

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    checkoutKey: order.checkoutKey,
    amountCents: order.totalCents,
    currency: order.currency,
    description: `Sale’s FCE ${order.orderNumber}`,
    redirectUrl: getReturnUrl(order.orderNumber, appUrl),
    webhookUrl: `${appUrl}/api/webhooks/mollie`,
    method,
    customer: {
      firstName: order.customer.firstName,
      lastName: order.customer.lastName,
      email: order.email,
      street: order.street,
      postalCode: order.postalCode,
      city: order.city,
      country: "DE",
    },
    lines: toPaymentLines(order),
  };
}

function requireCheckoutUrl(url: string | null): string {
  if (!url) {
    throw new PaymentProcessingError("CHECKOUT_URL_MISSING", 502);
  }

  if (!url.startsWith("https://") && !url.startsWith("/")) {
    throw new PaymentProcessingError("INVALID_CHECKOUT_URL", 502);
  }

  return url;
}

async function createPaymentForOrder(
  order: CheckoutOrder,
  appUrl: string,
): Promise<string> {
  const provider = getPaymentProvider();

  if (order.paymentReference) {
    const payment = await provider.getPayment(order.paymentReference);
    assertPaymentMatchesOrder(payment, order);
    const checkoutUrl = payment.checkoutUrl ??
      (isConfirmationOrderStatus(mapPaymentStatus(payment.status))
        ? getReturnUrl(order.orderNumber, appUrl)
        : null);
    const validUrl = requireCheckoutUrl(checkoutUrl);

    if (order.paymentCheckoutUrl !== validUrl) {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentCheckoutUrl: validUrl },
      });
    }

    return validUrl;
  }

  const payment = await provider.createPayment(
    toCreatePaymentInput(order, appUrl),
  );
  assertPaymentMatchesOrder(payment, order);
  const checkoutUrl = requireCheckoutUrl(payment.checkoutUrl);

  await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentReference: payment.id,
      paymentCheckoutUrl: checkoutUrl,
    },
  });

  return checkoutUrl;
}

function isTerminalOrderStatus(status: OrderStatus): boolean {
  return status !== OrderStatus.PENDING_PAYMENT;
}

export async function createCheckout(
  input: CheckoutInput,
): Promise<CheckoutResult> {
  const appUrl = getAppUrl();
  const deliveryWindow = getNextDeliveryWindow(
    new Date(),
    loadDeliveryConfig(),
  );

  if (input.tourDate !== deliveryWindow.tourDate) {
    throw new CheckoutValidationError(
      "Das Lieferfenster hat sich geändert. Bitte lade die Kasse neu.",
      "DELIVERY_WINDOW_CHANGED",
      409,
    );
  }

  const fingerprint = fingerprintCheckoutInput(input);
  const existing = await prisma.order.findUnique({
    where: { checkoutKey: input.checkoutKey },
    include: orderInclude,
  });

  if (existing) {
    if (existing.checkoutFingerprint !== fingerprint) {
      throw new CheckoutValidationError(
        "Der Checkout-Schlüssel wurde bereits für andere Daten verwendet.",
        "CHECKOUT_KEY_CONFLICT",
        409,
      );
    }

    if (isTerminalOrderStatus(existing.status)) {
      return {
        checkoutUrl: getReturnUrl(existing.orderNumber, appUrl),
        orderNumber: existing.orderNumber,
        created: false,
      };
    }

    return {
      checkoutUrl: await createPaymentForOrder(existing, appUrl),
      orderNumber: existing.orderNumber,
      created: false,
    };
  }

  const config = loadShopConfig();
  const products = await prisma.product.findMany({
    where: {
      id: { in: input.items.map((item) => item.productId) },
      isActive: true,
      merchant: { isActive: true },
    },
  });

  if (products.length !== input.items.length) {
    throw new CheckoutValidationError(
      "Mindestens ein Produkt ist nicht mehr verfügbar.",
      "PRODUCT_UNAVAILABLE",
      409,
    );
  }

  const productById = new Map(products.map((product) => [product.id, product]));
  const lines = input.items.map((item) => ({
    product: productById.get(item.productId)!,
    quantity: item.quantity,
  }));
  const totals = calculateCartTotals(
    lines.map((line) => ({
      priceCents: line.product.priceCents,
      quantity: line.quantity,
    })),
    config,
  );

  if (!totals.isMinimumMet) {
    throw new CheckoutValidationError(
      "Der Mindestbestellwert ist nicht erreicht.",
      "MINIMUM_ORDER_VALUE_NOT_MET",
      409,
    );
  }

  const order = await prisma.$transaction(async (transaction) => {
    const customerData = {
      firstName: input.customer.firstName,
      lastName: input.customer.lastName,
      phone: input.customer.phone,
      street: input.customer.street,
      postalCode: input.customer.postalCode,
      city: input.customer.city,
      country: input.customer.country,
    };
    const customer = await transaction.customer.upsert({
      where: { email: input.customer.email },
      update: customerData,
      create: { ...customerData, email: input.customer.email },
    });
    const deliveryDate = new Date(`${deliveryWindow.tourDate}T00:00:00.000Z`);
    const tourday = await transaction.tourday.upsert({
      where: { deliveryDate },
      update: {},
      create: {
        deliveryDate,
        cutoffAt: new Date(deliveryWindow.cutoffAt),
        deliveryStart: new Date(deliveryWindow.deliveryStart),
        deliveryEnd: new Date(deliveryWindow.deliveryEnd),
        status: TourdayStatus.OPEN,
      },
    });

    return transaction.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        checkoutKey: input.checkoutKey,
        checkoutFingerprint: fingerprint,
        customerId: customer.id,
        tourdayId: tourday.id,
        status: OrderStatus.PENDING_PAYMENT,
        subtotalCents: totals.subtotalCents,
        deliveryFeeCents: totals.deliveryFeeCents,
        totalCents: totals.totalCents,
        currency: config.currency,
        customerName: `${input.customer.firstName} ${input.customer.lastName}`,
        email: input.customer.email,
        phone: input.customer.phone,
        street: input.customer.street,
        postalCode: input.customer.postalCode,
        city: input.customer.city,
        country: input.customer.country,
        paymentProvider: getPaymentProviderName(),
        paymentMethod: input.method,
        items: {
          create: lines.map((line) => ({
            merchantId: line.product.merchantId,
            productId: line.product.id,
            productName: line.product.name,
            unit: line.product.unit,
            unitPriceCents: line.product.priceCents,
            quantity: line.quantity,
            totalCents: line.product.priceCents * line.quantity,
          })),
        },
      },
      include: orderInclude,
    });
  });

  return {
    checkoutUrl: await createPaymentForOrder(order, appUrl),
    orderNumber: order.orderNumber,
    created: true,
  };
}
