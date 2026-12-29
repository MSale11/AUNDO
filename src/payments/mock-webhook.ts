import { getAppUrl } from "./config";
import { PaymentProcessingError } from "./types";

export async function notifyMockWebhook(paymentId: string): Promise<void> {
  const response = await fetch(`${getAppUrl()}/api/webhooks/mollie`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ id: paymentId }),
  });

  if (!response.ok) {
    throw new PaymentProcessingError("MOCK_WEBHOOK_FAILED", 502);
  }
}
