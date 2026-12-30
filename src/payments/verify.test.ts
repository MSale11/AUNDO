import { describe, expect, it } from "vitest";
import type { Payment } from "./types";
import { assertPaymentMatchesOrder } from "./verify";

const payment: Payment = {
  id: "tr_test_123",
  status: "paid",
  amountCents: 3649,
  currency: "EUR",
  orderId: "order-1",
  orderNumber: "SF-1",
  checkoutUrl: null,
  paidAt: null,
};

const order = {
  id: "order-1",
  orderNumber: "SF-1",
  totalCents: 3649,
  currency: "EUR",
};

describe("assertPaymentMatchesOrder", () => {
  it("accepts a matching payment", () => {
    expect(() => assertPaymentMatchesOrder(payment, order)).not.toThrow();
  });

  it("rejects amount or order mismatches", () => {
    expect(() =>
      assertPaymentMatchesOrder(payment, { ...order, totalCents: 1 }),
    ).toThrow("PAYMENT_ORDER_MISMATCH");
    expect(() =>
      assertPaymentMatchesOrder(payment, { ...order, id: "other" }),
    ).toThrow("PAYMENT_ORDER_MISMATCH");
  });
});
