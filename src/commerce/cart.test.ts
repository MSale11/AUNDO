import { describe, expect, it } from "vitest";
import {
  calculateCartTotals,
  parseCartItems,
  type CartItem,
} from "./cart";

const config = {
  minimumOrderValueCents: 3000,
  deliveryFeeCents: 499,
  freeDeliveryFromCents: 8000,
  currency: "EUR",
};

const validItem: CartItem = {
  productId: "product-1",
  merchantId: "merchant-1",
  merchantName: "Backstube am Urban",
  merchantSlug: "backstube-am-urban",
  name: "Bauernbrot",
  priceCents: 450,
  unit: "Laib",
  imageUrl: null,
  quantity: 2,
};

describe("calculateCartTotals", () => {
  it("returns zero totals for an empty cart", () => {
    expect(calculateCartTotals([], config)).toEqual({
      itemCount: 0,
      subtotalCents: 0,
      deliveryFeeCents: 0,
      totalCents: 0,
      remainingToMinimumCents: 3000,
      isMinimumMet: false,
      isFreeDelivery: false,
    });
  });

  it("combines multiple merchants and applies the delivery fee", () => {
    const totals = calculateCartTotals(
      [
        { priceCents: 450, quantity: 2 },
        { priceCents: 420, quantity: 1 },
      ],
      config,
    );

    expect(totals).toMatchObject({
      itemCount: 3,
      subtotalCents: 1320,
      deliveryFeeCents: 499,
      totalCents: 1819,
      remainingToMinimumCents: 1680,
      isMinimumMet: false,
    });
  });

  it("accepts the exact minimum order value", () => {
    expect(
      calculateCartTotals([{ priceCents: 1500, quantity: 2 }], config),
    ).toMatchObject({
      subtotalCents: 3000,
      deliveryFeeCents: 499,
      totalCents: 3499,
      remainingToMinimumCents: 0,
      isMinimumMet: true,
    });
  });

  it("applies free delivery at the exact threshold", () => {
    expect(
      calculateCartTotals([{ priceCents: 4000, quantity: 2 }], config),
    ).toMatchObject({
      subtotalCents: 8000,
      deliveryFeeCents: 0,
      totalCents: 8000,
      isFreeDelivery: true,
    });
  });

  it("rejects invalid prices and quantities", () => {
    expect(() =>
      calculateCartTotals([{ priceCents: -1, quantity: 1 }], config),
    ).toThrow("invalid");
    expect(() =>
      calculateCartTotals([{ priceCents: 100, quantity: 1.5 }], config),
    ).toThrow("invalid");
  });
});

describe("parseCartItems", () => {
  it("accepts valid stored items and strips invalid entries", () => {
    expect(
      parseCartItems(
        JSON.stringify([validItem, { ...validItem, quantity: 0 }, "invalid"]),
      ),
    ).toEqual([validItem]);
  });

  it.each([null, "not-json", "{}", "[]"])(
    "handles empty or invalid storage: %s",
    (value) => {
      expect(parseCartItems(value)).toEqual([]);
    },
  );
});
