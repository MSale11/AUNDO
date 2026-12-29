import type { Prisma } from "@prisma/client";
import { formatMoney } from "@/commerce/money";

export type OrderConfirmationDetails = Prisma.OrderGetPayload<{
  include: { items: true; tourday: true };
}>;

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
};

export type ConfirmationMessage = EmailMessage & {
  orderNumber: string;
};

const deliveryDateFormatter = new Intl.DateTimeFormat("de-DE", {
  timeZone: "Europe/Berlin",
  weekday: "long",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const deliveryTimeFormatter = new Intl.DateTimeFormat("de-DE", {
  timeZone: "Europe/Berlin",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function buildConfirmationMessage(
  order: OrderConfirmationDetails,
): ConfirmationMessage {
  const itemLines = order.items.map(
    (item) =>
      `${item.quantity} × ${item.productName} (${item.unit}): ${formatMoney(item.totalCents, order.currency)}`,
  );
  const deliveryDate = deliveryDateFormatter.format(order.tourday.deliveryStart);
  const deliveryStart = deliveryTimeFormatter.format(order.tourday.deliveryStart);
  const deliveryEnd = deliveryTimeFormatter.format(order.tourday.deliveryEnd);

  return {
    to: order.email,
    subject: `Bestellung ${order.orderNumber} bestätigt`,
    orderNumber: order.orderNumber,
    text: [
      `Guten Tag ${order.customerName},`,
      "",
      "vielen Dank für deine Bestellung bei Sale’s FCE.",
      `Bestellnummer: ${order.orderNumber}`,
      `Lieferfenster: ${deliveryDate}, ${deliveryStart}–${deliveryEnd} Uhr`,
      "",
      "Artikel:",
      ...itemLines,
      `Liefergebühr: ${formatMoney(order.deliveryFeeCents, order.currency)}`,
      `Gesamtbetrag: ${formatMoney(order.totalCents, order.currency)}`,
      "",
      "Lieferadresse:",
      order.customerName,
      order.street,
      `${order.postalCode} ${order.city}`,
      "",
      "Viele Grüße",
      "Dein Sale’s-FCE-Team",
    ].join("\n"),
  };
}
