import {
  areMockServicesEnabled,
  getPaymentProviderName,
} from "./config";
import { molliePaymentProvider } from "./mollie";
import { mockPaymentProvider } from "./mock";
import {
  PaymentProcessingError,
  type PaymentProvider,
} from "./types";

export function getPaymentProvider(): PaymentProvider {
  const provider = getPaymentProviderName();

  if (provider === "mock") {
    if (!areMockServicesEnabled()) {
      throw new PaymentProcessingError("MOCK_SERVICES_DISABLED", 403);
    }

    return mockPaymentProvider;
  }

  return molliePaymentProvider;
}
