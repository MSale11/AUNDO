import { PaymentProcessingError, type Payment } from "./types";

type OrderPaymentDetails = {
  id: string;
  orderNumber: string;
  totalCents: number;
  currency: string;
};

export function assertPaymentMatchesOrder(
  payment: Payment,
  order: OrderPaymentDetails,
): void {
  if (
    payment.orderId !== order.id ||
    payment.orderNumber !== order.orderNumber ||
    payment.amountCents !== order.totalCents ||
    payment.currency !== order.currency
  ) {
    throw new PaymentProcessingError("PAYMENT_ORDER_MISMATCH", 409);
  }
}
