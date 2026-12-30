export type ShopConfig = {
  minimumOrderValueCents: number;
  deliveryFeeCents: number;
  freeDeliveryFromCents: number;
  currency: string;
  standardCommissionPercent: number;
  minimumCommissionPercent: number;
  loyaltyDiscountPerFullYear: number;
};

export const defaultShopConfig: ShopConfig = {
  minimumOrderValueCents: 3000,
  deliveryFeeCents: 499,
  freeDeliveryFromCents: 8000,
  currency: "EUR",
  standardCommissionPercent: 15,
  minimumCommissionPercent: 12,
  loyaltyDiscountPerFullYear: 1,
};

type Environment = Record<string, string | undefined>;

function readNumber(
  env: Environment,
  key: string,
  fallback: number,
  integer: boolean,
): number {
  const raw = env[key];

  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }

  const value = Number(raw);

  if (!Number.isFinite(value) || value < 0 || (integer && !Number.isInteger(value))) {
    const expectation = integer
      ? "a non-negative integer"
      : "a non-negative number";
    throw new Error(`${key} must be ${expectation}.`);
  }

  return value;
}

export function loadShopConfig(env: Environment = process.env): ShopConfig {
  const config: ShopConfig = {
    minimumOrderValueCents: readNumber(
      env,
      "SHOP_MINIMUM_ORDER_VALUE_CENTS",
      defaultShopConfig.minimumOrderValueCents,
      true,
    ),
    deliveryFeeCents: readNumber(
      env,
      "SHOP_DELIVERY_FEE_CENTS",
      defaultShopConfig.deliveryFeeCents,
      true,
    ),
    freeDeliveryFromCents: readNumber(
      env,
      "SHOP_FREE_DELIVERY_FROM_CENTS",
      defaultShopConfig.freeDeliveryFromCents,
      true,
    ),
    currency: env.SHOP_CURRENCY?.trim().toUpperCase() || defaultShopConfig.currency,
    standardCommissionPercent: readNumber(
      env,
      "COMMISSION_STANDARD_PERCENT",
      defaultShopConfig.standardCommissionPercent,
      false,
    ),
    minimumCommissionPercent: readNumber(
      env,
      "COMMISSION_MINIMUM_PERCENT",
      defaultShopConfig.minimumCommissionPercent,
      false,
    ),
    loyaltyDiscountPerFullYear: readNumber(
      env,
      "COMMISSION_LOYALTY_DISCOUNT_PER_FULL_YEAR",
      defaultShopConfig.loyaltyDiscountPerFullYear,
      false,
    ),
  };

  if (!/^[A-Z]{3}$/.test(config.currency)) {
    throw new Error("SHOP_CURRENCY must be a three-letter ISO currency code.");
  }

  if (config.minimumCommissionPercent > config.standardCommissionPercent) {
    throw new Error(
      "COMMISSION_MINIMUM_PERCENT cannot exceed COMMISSION_STANDARD_PERCENT.",
    );
  }

  return config;
}
