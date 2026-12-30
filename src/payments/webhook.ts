import { PaymentProcessingError } from "./types";

export function extractPaymentId(rawBody: string, contentType: string): string {
  let value: unknown;

  if (contentType.toLowerCase().includes("application/json")) {
    try {
      const parsed: unknown = JSON.parse(rawBody);
      value =
        typeof parsed === "object" && parsed !== null
          ? (parsed as Record<string, unknown>).id
          : undefined;
    } catch {
      throw new PaymentProcessingError("INVALID_WEBHOOK", 400);
    }
  } else {
    value = new URLSearchParams(rawBody).get("id");
  }

  if (typeof value !== "string" || !/^tr_[A-Za-z0-9_-]{1,100}$/.test(value)) {
    throw new PaymentProcessingError("INVALID_PAYMENT_ID", 400);
  }

  return value;
}
