import { describe, expect, it } from "vitest";
import { resolveRuntimeConfig } from "./runtime-shared";

const environment = {
  SHOP_MINIMUM_ORDER_VALUE_CENTS: "3000",
  SHOP_DELIVERY_FEE_CENTS: "499",
  SHOP_FREE_DELIVERY_FROM_CENTS: "8000",
  SHOP_CURRENCY: "EUR",
  COMMISSION_STANDARD_PERCENT: "15",
  COMMISSION_MINIMUM_PERCENT: "12",
  COMMISSION_LOYALTY_DISCOUNT_PER_FULL_YEAR: "1",
  DELIVERY_START_HOUR: "12",
  DELIVERY_END_HOUR: "20",
  DELIVERY_CUTOFF_TIME: "23:59",
};

describe("runtime configuration", () => {
  it("uses environment values without database overrides", () => {
    const config = resolveRuntimeConfig([], environment);

    expect(config.shop.minimumOrderValueCents).toBe(3000);
    expect(config.delivery.cutoffHour).toBe(23);
  });

  it("gives valid database values precedence", () => {
    const config = resolveRuntimeConfig(
      [
        { key: "shop.minimumOrderValueCents", value: 4000 },
        { key: "shop.deliveryFeeCents", value: 599 },
        { key: "delivery.cutoffTime", value: "22:30" },
        { key: "unknown.key", value: "ignored" },
      ],
      environment,
    );

    expect(config.shop.minimumOrderValueCents).toBe(4000);
    expect(config.shop.deliveryFeeCents).toBe(599);
    expect(config.delivery.cutoffHour).toBe(22);
    expect(config.delivery.cutoffMinute).toBe(30);
  });

  it("rejects invalid stored values", () => {
    expect(() =>
      resolveRuntimeConfig(
        [{ key: "shop.minimumOrderValueCents", value: -1 }],
        environment,
      ),
    ).toThrow();
    expect(() =>
      resolveRuntimeConfig(
        [{ key: "shop.currency", value: { invalid: true } }],
        environment,
      ),
    ).toThrow("string or number");
  });
});
