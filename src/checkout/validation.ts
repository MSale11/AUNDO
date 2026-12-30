import { createHash } from "node:crypto";

export const CHECKOUT_PAYMENT_METHODS = ["creditcard", "klarna"] as const;

export type CheckoutPaymentMethod = (typeof CHECKOUT_PAYMENT_METHODS)[number];

export type CheckoutCustomer = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  street: string;
  postalCode: string;
  city: string;
  country: "DE";
};

export type CheckoutInput = {
  customer: CheckoutCustomer;
  items: Array<{ productId: string; quantity: number }>;
  method: CheckoutPaymentMethod;
  tourDate: string;
  deliveryConfirmed: true;
  checkoutKey: string;
};

export class CheckoutValidationError extends Error {
  constructor(
    message: string,
    public readonly code = "INVALID_CHECKOUT",
    public readonly statusCode = 400,
  ) {
    super(message);
    this.name = "CheckoutValidationError";
  }
}

function asRecord(value: unknown, message: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new CheckoutValidationError(message);
  }

  return value as Record<string, unknown>;
}

const FIELD_LABELS: Record<string, string> = {
  firstName: "Vorname",
  lastName: "Nachname",
  email: "E-Mail-Adresse",
  street: "Straße und Hausnummer",
  postalCode: "Postleitzahl",
  city: "Ort",
  phone: "Telefonnummer",
  productId: "Produkt",
  tourDate: "Lieferdatum",
  method: "Zahlart",
  checkoutKey: "Checkout-Schlüssel",
};

function readString(
  record: Record<string, unknown>,
  key: string,
  minimum: number,
  maximum: number,
): string {
  const value = record[key];
  const label = FIELD_LABELS[key] ?? key;

  if (typeof value !== "string") {
    throw new CheckoutValidationError(`${label} ist erforderlich.`);
  }

  const trimmed = value.trim();

  if (trimmed.length < minimum || trimmed.length > maximum) {
    throw new CheckoutValidationError(
      `${label} muss zwischen ${minimum} und ${maximum} Zeichen lang sein.`,
    );
  }

  return trimmed;
}

function parseCustomer(value: unknown): CheckoutCustomer {
  const record = asRecord(value, "Kundendaten sind erforderlich.");
  const firstName = readString(record, "firstName", 2, 80);
  const lastName = readString(record, "lastName", 2, 80);
  const email = readString(record, "email", 5, 254).toLowerCase();
  const street = readString(record, "street", 3, 120);
  const postalCode = readString(record, "postalCode", 5, 5);
  const city = readString(record, "city", 2, 80);
  const country = record.country === undefined ? "DE" : record.country;
  const phoneValue = record.phone;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new CheckoutValidationError("Bitte gib eine gültige E-Mail-Adresse ein.");
  }

  if (!/^\d{5}$/.test(postalCode)) {
    throw new CheckoutValidationError("Die Postleitzahl muss fünfstellig sein.");
  }

  if (country !== "DE") {
    throw new CheckoutValidationError("Derzeit ist nur Lieferung nach Deutschland möglich.");
  }

  let phone: string | null = null;

  if (phoneValue !== undefined && phoneValue !== null && phoneValue !== "") {
    phone = readString(record, "phone", 5, 40);

    if (!/^[+0-9()\/\s-]+$/.test(phone)) {
      throw new CheckoutValidationError("Die Telefonnummer enthält ungültige Zeichen.");
    }
  }

  return {
    firstName,
    lastName,
    email,
    phone,
    street,
    postalCode,
    city,
    country,
  };
}

function parseItems(value: unknown): CheckoutInput["items"] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 50) {
    throw new CheckoutValidationError(
      "Der Warenkorb muss zwischen einem und 50 Artikeln enthalten.",
    );
  }

  const quantities = new Map<string, number>();

  for (const valueItem of value) {
    const item = asRecord(valueItem, "Ungültige Warenkorbdaten.");
    const productId = readString(item, "productId", 1, 100);
    const quantity = item.quantity;

    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1) {
      throw new CheckoutValidationError("Die Menge muss eine positive ganze Zahl sein.");
    }

    const totalQuantity = (quantities.get(productId) ?? 0) + quantity;

    if (totalQuantity > 99) {
      throw new CheckoutValidationError("Die maximale Menge je Produkt beträgt 99.");
    }

    quantities.set(productId, totalQuantity);
  }

  return Array.from(quantities, ([productId, quantity]) => ({
    productId,
    quantity,
  })).sort((left, right) => left.productId.localeCompare(right.productId));
}

function parseTourDate(value: unknown): string {
  const tourDate = readString({ tourDate: value }, "tourDate", 10, 10);
  const date = new Date(`${tourDate}T00:00:00.000Z`);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(tourDate) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== tourDate
  ) {
    throw new CheckoutValidationError("Das Lieferdatum ist ungültig.");
  }

  return tourDate;
}

export function parseCheckoutInput(value: unknown): CheckoutInput {
  const record = asRecord(value, "Ungültige Checkout-Daten.");
  const method = readString(record, "method", 1, 30);

  if (!CHECKOUT_PAYMENT_METHODS.includes(method as CheckoutPaymentMethod)) {
    throw new CheckoutValidationError("Die gewählte Zahlart wird nicht unterstützt.");
  }

  const checkoutKey = readString(record, "checkoutKey", 36, 36).toLowerCase();

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
      checkoutKey,
    )
  ) {
    throw new CheckoutValidationError("Der Checkout-Schlüssel ist ungültig.");
  }

  if (record.deliveryConfirmed !== true) {
    throw new CheckoutValidationError("Bitte bestätige das Lieferfenster.");
  }

  return {
    customer: parseCustomer(record.customer),
    items: parseItems(record.items),
    method: method as CheckoutPaymentMethod,
    tourDate: parseTourDate(record.tourDate),
    deliveryConfirmed: true,
    checkoutKey,
  };
}

export function fingerprintCheckoutInput(input: CheckoutInput): string {
  const canonical = {
    customer: input.customer,
    items: input.items,
    method: input.method,
    tourDate: input.tourDate,
  };

  return createHash("sha256").update(JSON.stringify(canonical)).digest("hex");
}
