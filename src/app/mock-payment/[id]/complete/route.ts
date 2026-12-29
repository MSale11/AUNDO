import {
  areMockServicesEnabled,
  getPaymentProviderName,
} from "@/payments/config";
import { notifyMockWebhook } from "@/payments/mock-webhook";
import {
  getMockPaymentRecord,
  setMockPaymentStatus,
} from "@/payments/mock";
import { PaymentProcessingError } from "@/payments/types";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (getPaymentProviderName() !== "mock" || !areMockServicesEnabled()) {
    return new Response(null, { status: 404 });
  }

  try {
    const { id } = await params;
    const payment = getMockPaymentRecord(id);
    setMockPaymentStatus(id, payment.method === "klarna" ? "authorized" : "paid");
    await notifyMockWebhook(id);
    return Response.redirect(payment.redirectUrl, 303);
  } catch (error) {
    if (error instanceof PaymentProcessingError) {
      return Response.json(
        { error: error.code },
        { status: error.statusCode },
      );
    }

    return Response.json({ error: "MOCK_PAYMENT_FAILED" }, { status: 500 });
  }
}
