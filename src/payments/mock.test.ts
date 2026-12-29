import { afterEach, describe, expect, it } from "vitest";
import {
  getMockPaymentRecord,
  mockPaymentProvider,
  resetMockPayments,
  setMockPaymentStatus,
} from "./mock";
import type { CreatePaymentInput } from "./types";

const input: CreatePaymentInput = {
  orderId: "order-1",
  orderNumber: "SF-1",
  checkoutKey: "123e4567-e89b-42d3-a456-426614174000",
  amountCents: 3649,
  currency: "EUR",
  description: "Bestellung SF-1",
  redirectUrl: "http://127.0.0.1:3000/checkout/return?orderNumber=SF-1",
  webhookUrl: "http://127.0.0.1:3000/api/webhooks/mollie",
  method: "creditcard",
  customer: {
    firstName: "Erika",
    lastName: "Mustermann",
    email: "erika@example.invalid",
    street: "Demo-Weg 1",
    postalCode: "94078",
    city: "Freyung",
    country: "DE",
  },
  lines: [],
};

afterEach(() => resetMockPayments());

describe("mockPaymentProvider", () => {
  it("creates and retrieves a payment", async () => {
    const created = await mockPaymentProvider.createPayment(input);
    const retrieved = await mockPaymentProvider.getPayment(created.id);

    expect(retrieved).toMatchObject({
      orderId: "order-1",
      amountCents: 3649,
      status: "open",
      method: "creditcard",
    });
    expect(created.checkoutUrl).toContain("/mock-payment/tr_mock_");
  });

  it("updates the payment status", async () => {
    const created = await mockPaymentProvider.createPayment(input);
    setMockPaymentStatus(created.id, "paid");

    expect(getMockPaymentRecord(created.id).status).toBe("paid");
    expect(getMockPaymentRecord(created.id).paidAt).not.toBeNull();
  });
});
