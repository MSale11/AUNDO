import { OrderStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  isConfirmationOrderStatus,
  mapPaymentStatus,
  resolveOrderStatus,
} from "./status";

describe("payment status mapping", () => {
  it.each([
    ["open", OrderStatus.PENDING_PAYMENT],
    ["pending", OrderStatus.PENDING_PAYMENT],
    ["authorized", OrderStatus.ACCEPTED],
    ["paid", OrderStatus.PAID],
    ["canceled", OrderStatus.CANCELLED],
    ["expired", OrderStatus.CANCELLED],
    ["failed", OrderStatus.PAYMENT_FAILED],
    ["refunded", OrderStatus.REFUNDED],
    ["charged_back", OrderStatus.REFUNDED],
  ] as const)("maps %s", (paymentStatus, orderStatus) => {
    expect(mapPaymentStatus(paymentStatus)).toBe(orderStatus);
  });

  it("does not regress a paid order to pending", () => {
    expect(
      resolveOrderStatus(OrderStatus.PAID, OrderStatus.PENDING_PAYMENT),
    ).toBe(OrderStatus.PAID);
  });

  it("does not regress paid to authorized", () => {
    expect(resolveOrderStatus(OrderStatus.PAID, OrderStatus.ACCEPTED)).toBe(
      OrderStatus.PAID,
    );
  });

  it("marks only paid and accepted orders for confirmation", () => {
    expect(isConfirmationOrderStatus(OrderStatus.PAID)).toBe(true);
    expect(isConfirmationOrderStatus(OrderStatus.ACCEPTED)).toBe(true);
    expect(isConfirmationOrderStatus(OrderStatus.PENDING_PAYMENT)).toBe(false);
  });
});
