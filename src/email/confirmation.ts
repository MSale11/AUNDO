import { ConfirmationEmailStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PaymentProcessingError } from "@/payments/types";
import { deliverConfirmationMessage } from "./mailer";
import { buildConfirmationMessage } from "./message";

function getErrorCode(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;

    if (typeof code === "string" || typeof code === "number") {
      return String(code).slice(0, 80);
    }
  }

  return "SEND_FAILED";
}

export async function sendOrderConfirmation(orderId: string): Promise<void> {
  const staleBefore = new Date(Date.now() - 15 * 60 * 1000);
  const claimed = await prisma.orderConfirmationEmail.updateMany({
    where: {
      orderId,
      OR: [
        { status: ConfirmationEmailStatus.PENDING },
        { status: ConfirmationEmailStatus.FAILED },
        {
          AND: [
            { status: ConfirmationEmailStatus.SENDING },
            { updatedAt: { lt: staleBefore } },
          ],
        },
      ],
    },
    data: {
      status: ConfirmationEmailStatus.SENDING,
      attempts: { increment: 1 },
      lastErrorCode: null,
    },
  });

  if (claimed.count !== 1) {
    return;
  }

  try {
    const order = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { items: true, tourday: true },
    });
    await deliverConfirmationMessage(buildConfirmationMessage(order));
    await prisma.orderConfirmationEmail.update({
      where: { orderId },
      data: {
        status: ConfirmationEmailStatus.SENT,
        sentAt: new Date(),
        lastErrorCode: null,
      },
    });
  } catch (error) {
    await prisma.orderConfirmationEmail
      .update({
        where: { orderId },
        data: {
          status: ConfirmationEmailStatus.FAILED,
          lastErrorCode: getErrorCode(error),
        },
      })
      .catch(() => undefined);
    throw new PaymentProcessingError("CONFIRMATION_EMAIL_FAILED", 500);
  }
}
