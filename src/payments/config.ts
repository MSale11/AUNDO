export function getAppUrl(): string {
  const value = process.env.APP_URL;

  if (!value) {
    throw new Error("APP_URL is not configured.");
  }

  const url = new URL(value);
  const isLoopback = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("APP_URL must use HTTP or HTTPS.");
  }

  if (process.env.NODE_ENV === "production" && url.protocol !== "https:" && !isLoopback) {
    throw new Error("APP_URL must use HTTPS in production.");
  }

  return value.replace(/\/$/, "");
}

export function getPaymentProviderName(): "mollie" | "mock" {
  const value =
    process.env.PAYMENT_PROVIDER ??
    (process.env.NODE_ENV === "production" ? "mollie" : "mock");

  if (value !== "mollie" && value !== "mock") {
    throw new Error("PAYMENT_PROVIDER must be mollie or mock.");
  }

  return value;
}

export function getMailTransportName(): "smtp" | "mock" {
  const value =
    process.env.MAIL_TRANSPORT ??
    (process.env.NODE_ENV === "production" ? "smtp" : "mock");

  if (value !== "smtp" && value !== "mock") {
    throw new Error("MAIL_TRANSPORT must be smtp or mock.");
  }

  return value;
}

export function areMockServicesEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_MOCK_SERVICES === "true"
  );
}
