import {
  Client,
  InvalidSignatureException,
  SignatureValidator,
} from "mollie-api-typescript";
import type { PaymentResponse } from "mollie-api-typescript/models";
import { amountToCents, centsToAmount } from "./amount";
import {
  PaymentProcessingError,
  type Payment,
  type PaymentProvider,
  type PaymentStatus,
} from "./types";

const globalForMollie = globalThis as unknown as {
  client: Client | undefined;
};

const SUPPORTED_STATUSES = new Set<PaymentStatus>([
  "open",
  "pending",
  "authorized",
  "paid",
  "canceled",
  "expired",
  "failed",
  "refunded",
  "charged_back",
]);

function getClient(): Client {
  if (globalForMollie.client) {
    return globalForMollie.client;
  }

  const apiKey = process.env.MOLLIE_API_KEY;

  if (!apiKey) {
    throw new PaymentProcessingError("MOLLIE_NOT_CONFIGURED", 500);
  }

  globalForMollie.client = new Client({ security: { apiKey } });
  return globalForMollie.client;
}

function mapMetadata(response: PaymentResponse): {
  orderId: string;
  orderNumber: string;
} {
  const metadata = response.metadata;

  if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) {
    throw new PaymentProcessingError("INVALID_PAYMENT_METADATA", 502);
  }

  const record = metadata as Record<string, unknown>;

  if (
    typeof record.orderId !== "string" ||
    typeof record.orderNumber !== "string"
  ) {
    throw new PaymentProcessingError("INVALID_PAYMENT_METADATA", 502);
  }

  return { orderId: record.orderId, orderNumber: record.orderNumber };
}

function mapPayment(response: PaymentResponse): Payment {
  if (!SUPPORTED_STATUSES.has(response.status as PaymentStatus)) {
    throw new PaymentProcessingError("UNSUPPORTED_PAYMENT_STATUS", 502);
  }

  const metadata = mapMetadata(response);

  return {
    id: response.id,
    status: response.status as PaymentStatus,
    amountCents: amountToCents(response.amount.value),
    currency: response.amount.currency,
    orderId: metadata.orderId,
    orderNumber: metadata.orderNumber,
    checkoutUrl: response.links.checkout?.href ?? null,
    paidAt: response.paidAt ?? null,
  };
}

export const molliePaymentProvider: PaymentProvider = {
  async createPayment(input) {
    const response = await getClient().payments.create({
      idempotencyKey: input.checkoutKey,
      paymentRequest: {
        amount: {
          currency: input.currency,
          value: centsToAmount(input.amountCents),
        },
        description: input.description,
        redirectUrl: input.redirectUrl,
        webhookUrl: input.webhookUrl,
        method: input.method,
        locale: "de_DE",
        metadata: {
          orderId: input.orderId,
          orderNumber: input.orderNumber,
        },
        billingAddress: {
          givenName: input.customer.firstName,
          familyName: input.customer.lastName,
          streetAndNumber: input.customer.street,
          postalCode: input.customer.postalCode,
          city: input.customer.city,
          country: input.customer.country,
          email: input.customer.email,
        },
        shippingAddress: {
          givenName: input.customer.firstName,
          familyName: input.customer.lastName,
          streetAndNumber: input.customer.street,
          postalCode: input.customer.postalCode,
          city: input.customer.city,
          country: input.customer.country,
          email: input.customer.email,
        },
        lines: input.lines.map((line) => ({
          description: line.description,
          quantity: line.quantity,
          quantityUnit: line.quantityUnit,
          unitPrice: {
            currency: input.currency,
            value: centsToAmount(line.unitPriceCents),
          },
          totalAmount: {
            currency: input.currency,
            value: centsToAmount(line.totalCents),
          },
        })),
      },
    });

    return mapPayment(response);
  },

  async getPayment(paymentId) {
    const response = await getClient().payments.get({ paymentId });
    return mapPayment(response);
  },
};

export async function verifyMollieWebhookSignature(
  rawBody: string,
  signature: string | null,
): Promise<boolean> {
  const secret = process.env.MOLLIE_WEBHOOK_SECRET;

  if (!secret) {
    return true;
  }

  if (!signature) {
    return false;
  }

  try {
    const validator = new SignatureValidator(secret);
    return await validator.validatePayload(rawBody, signature);
  } catch (error) {
    if (error instanceof InvalidSignatureException) {
      return false;
    }

    throw error;
  }
}
