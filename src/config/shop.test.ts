import { describe, expect, it } from "vitest";
import { loadShopConfig } from "./shop";

describe("loadShopConfig", () => {
  it("uses the approved defaults", () => {
    expect(loadShopConfig({})).toEqual({
      minimumOrderValueCents: 3000,
      deliveryFeeCents: 499,
      freeDeliveryFromCents: 8000,
      currency: "EUR",
      standardCommissionPercent: 15,
      minimumCommissionPercent: 12,
      loyaltyDiscountPerFullYear: 1,
    });
  });

  it("reads environment overrides", () => {
    expect(
      loadShopConfig({
        SHOP_MINIMUM_ORDER_VALUE_CENTS: "5000",
        SHOP_DELIVERY_FEE_CENTS: "599",
        SHOP_FREE_DELIVERY_FROM_CENTS: "10000",
        SHOP_CURRENCY: "eur",
        COMMISSION_STANDARD_PERCENT: "18.5",
        COMMISSION_MINIMUM_PERCENT: "12.5",
        COMMISSION_LOYALTY_DISCOUNT_PER_FULL_YEAR: "1.5",
      }),
    ).toEqual({
      minimumOrderValueCents: 5000,
      deliveryFeeCents: 599,
      freeDeliveryFromCents: 10000,
      currency: "EUR",
      standardCommissionPercent: 18.5,
      minimumCommissionPercent: 12.5,
      loyaltyDiscountPerFullYear: 1.5,
    });
  });

  it.each(["-1", "1.5", "invalid"])(
    "rejects an invalid integer amount: %s",
    (value) => {
      expect(() =>
        loadShopConfig({ SHOP_MINIMUM_ORDER_VALUE_CENTS: value }),
      ).toThrow("SHOP_MINIMUM_ORDER_VALUE_CENTS");
    },
  );

  it("rejects an invalid currency", () => {
    expect(() => loadShopConfig({ SHOP_CURRENCY: "EURO" })).toThrow(
      "SHOP_CURRENCY",
    );
  });

  it("rejects a minimum commission above the standard commission", () => {
    expect(() =>
      loadShopConfig({
        COMMISSION_STANDARD_PERCENT: "15",
        COMMISSION_MINIMUM_PERCENT: "16",
      }),
    ).toThrow("COMMISSION_MINIMUM_PERCENT");
  });

});
