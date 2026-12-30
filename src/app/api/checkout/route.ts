import { createCheckout } from "@/checkout/order";
import {
  CheckoutValidationError,
  parseCheckoutInput,
} from "@/checkout/validation";
import { PaymentProcessingError } from "@/payments/types";
import {
  checkoutRateLimiter,
  enforceRateLimit,
} from "@/security/request-rate-limit";

export async function POST(request: Request) {
  const rateLimitResponse = enforceRateLimit(request, checkoutRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const body: unknown = await request.json().catch(() => {
      throw new CheckoutValidationError(
        "Der Anfrage-Body ist kein gültiges JSON.",
        "INVALID_JSON",
      );
    });
    const input = parseCheckoutInput(body);
    const result = await createCheckout(input);

    return Response.json(result, { status: result.created ? 201 : 200 });
  } catch (error) {
    if (error instanceof CheckoutValidationError) {
      return Response.json(
        { error: error.message, code: error.code },
        { status: error.statusCode },
      );
    }

    if (error instanceof PaymentProcessingError) {
      return Response.json(
        { error: error.message, code: error.code },
        { status: error.statusCode },
      );
    }

    return Response.json(
      {
        error: "Der Checkout konnte nicht erstellt werden.",
        code: "CHECKOUT_FAILED",
      },
      { status: 500 },
    );
  }
}
