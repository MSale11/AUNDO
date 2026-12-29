import { getPaymentProviderName } from "@/payments/config";
import { verifyMollieWebhookSignature } from "@/payments/mollie";
import { processPaymentById } from "@/payments/processor";
import { PaymentProcessingError } from "@/payments/types";
import { extractPaymentId } from "@/payments/webhook";

export async function POST(request: Request) {
  const rawBody = await request.text();

  try {
    if (getPaymentProviderName() === "mollie") {
      const valid = await verifyMollieWebhookSignature(
        rawBody,
        request.headers.get("x-mollie-signature"),
      );

      if (!valid) {
        throw new PaymentProcessingError("INVALID_SIGNATURE", 401);
      }
    }

    const paymentId = extractPaymentId(
      rawBody,
      request.headers.get("content-type") ?? "",
    );
    const { order } = await processPaymentById(paymentId);

    return Response.json({ received: true, status: order.status });
  } catch (error) {
    if (error instanceof PaymentProcessingError) {
      return Response.json(
        { error: error.code },
        { status: error.statusCode },
      );
    }

    return Response.json({ error: "WEBHOOK_FAILED" }, { status: 500 });
  }
}
