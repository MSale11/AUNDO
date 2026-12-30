import { randomUUID } from "node:crypto";
import {
  PaymentProcessingError,
  type CreatePaymentInput,
  type Payment,
  type PaymentMethod,
  type PaymentProvider,
  type PaymentStatus,
} from "./types";

export type MockPaymentRecord = Payment & {
  method: PaymentMethod;
  redirectUrl: string;
};

const globalForMockPayments = globalThis as unknown as {
  payments: Map<string, MockPaymentRecord> | undefined;
};

const payments = globalForMockPayments.payments ?? new Map<string, MockPaymentRecord>();
globalForMockPayments.payments = payments;

export function getMockPaymentRecord(paymentId: string): MockPaymentRecord {
  const payment = payments.get(paymentId);

  if (!payment) {
    throw new PaymentProcessingError("PAYMENT_NOT_FOUND", 404);
  }

  return payment;
}

export function setMockPaymentStatus(
  paymentId: string,
  status: PaymentStatus,
): MockPaymentRecord {
  const payment = getMockPaymentRecord(paymentId);
  payment.status = status;

  if (status === "paid" && !payment.paidAt) {
    payment.paidAt = new Date().toISOString();
  }

  return payment;
}

export function resetMockPayments(): void {
  payments.clear();
}

export const mockPaymentProvider: PaymentProvider = {
  async createPayment(input: CreatePaymentInput) {
    const id = `tr_mock_${randomUUID()}`;
    const payment: MockPaymentRecord = {
      id,
      status: "open",
      amountCents: input.amountCents,
      currency: input.currency,
      orderId: input.orderId,
      orderNumber: input.orderNumber,
      checkoutUrl: `/mock-payment/${id}?orderNumber=${encodeURIComponent(input.orderNumber)}`,
      paidAt: null,
      method: input.method,
      redirectUrl: input.redirectUrl,
    };

    payments.set(id, payment);
    return payment;
  },

  async getPayment(paymentId) {
    return getMockPaymentRecord(paymentId);
  },
};
