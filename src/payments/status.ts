import { OrderStatus } from "@prisma/client";
import type { PaymentStatus } from "./types";

export function mapPaymentStatus(status: PaymentStatus): OrderStatus {
  switch (status) {
    case "open":
    case "pending":
      return OrderStatus.PENDING_PAYMENT;
    case "authorized":
      return OrderStatus.ACCEPTED;
    case "paid":
      return OrderStatus.PAID;
    case "canceled":
    case "expired":
      return OrderStatus.CANCELLED;
    case "failed":
      return OrderStatus.PAYMENT_FAILED;
    case "refunded":
    case "charged_back":
      return OrderStatus.REFUNDED;
    default:
      throw new Error("Unsupported payment status.");
  }
}

export function resolveOrderStatus(
  current: OrderStatus,
  next: OrderStatus,
): OrderStatus {
  if (current === OrderStatus.REFUNDED) {
    return current;
  }

  if (
    (current === OrderStatus.PAID || current === OrderStatus.ACCEPTED) &&
    next === OrderStatus.PENDING_PAYMENT
  ) {
    return current;
  }

  if (current === OrderStatus.PAID && next === OrderStatus.ACCEPTED) {
    return current;
  }

  return next;
}

export function isConfirmationOrderStatus(status: OrderStatus): boolean {
  return status === OrderStatus.PAID || status === OrderStatus.ACCEPTED;
}
