import { OrderStatus } from "@prisma/client";
import { sendOrderConfirmation } from "@/email/confirmation";
import { prisma } from "@/lib/prisma";
import { getPaymentProvider } from "./provider";
import {
  isConfirmationOrderStatus,
  mapPaymentStatus,
  resolveOrderStatus,
} from "./status";
import {
  PaymentProcessingError,
  type Payment,
} from "./types";
import { assertPaymentMatchesOrder } from "./verify";

export async function processPayment(payment: Payment) {
  const current = await prisma.order.findUnique({
    where: { paymentReference: payment.id },
  });

  if (!current) {
    throw new PaymentProcessingError("ORDER_NOT_FOUND", 404);
  }

  assertPaymentMatchesOrder(payment, current);
  const mappedStatus = mapPaymentStatus(payment.status);
  const nextStatus = resolveOrderStatus(current.status, mappedStatus);
  const paidAt =
    nextStatus === OrderStatus.PAID
      ? current.paidAt ??
        (payment.paidAt ? new Date(payment.paidAt) : new Date())
      : current.paidAt;

  const order = await prisma.$transaction(async (transaction) => {
    const updated = await transaction.order.update({
      where: { id: current.id },
      data: { status: nextStatus, paidAt },
    });

    if (isConfirmationOrderStatus(nextStatus)) {
      await transaction.orderConfirmationEmail.upsert({
        where: { orderId: current.id },
        update: {},
        create: { orderId: current.id },
      });
    }

    return updated;
  });

  if (isConfirmationOrderStatus(nextStatus)) {
    await sendOrderConfirmation(order.id);
  }

  return { order, payment };
}

export async function processPaymentById(paymentId: string) {
  const payment = await getPaymentProvider().getPayment(paymentId);
  return processPayment(payment);
}
