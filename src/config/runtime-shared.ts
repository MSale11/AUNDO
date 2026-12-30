import { loadDeliveryConfig, type DeliveryConfig } from "./delivery";
import { loadShopConfig, type ShopConfig } from "./shop";

export type RuntimeConfig = {
  shop: ShopConfig;
  delivery: DeliveryConfig;
};

export type RuntimeConfigEntry = {
  key: string;
  value: unknown;
};

export const runtimeConfigKeys = [
  "shop.minimumOrderValueCents",
  "shop.deliveryFeeCents",
  "shop.freeDeliveryFromCents",
  "shop.currency",
  "commission.standardPercent",
  "commission.minimumPercent",
  "commission.loyaltyDiscountPerFullYear",
  "delivery.startHour",
  "delivery.endHour",
  "delivery.cutoffTime",
] as const;

const environmentKeys: Record<(typeof runtimeConfigKeys)[number], string> = {
  "shop.minimumOrderValueCents": "SHOP_MINIMUM_ORDER_VALUE_CENTS",
  "shop.deliveryFeeCents": "SHOP_DELIVERY_FEE_CENTS",
  "shop.freeDeliveryFromCents": "SHOP_FREE_DELIVERY_FROM_CENTS",
  "shop.currency": "SHOP_CURRENCY",
  "commission.standardPercent": "COMMISSION_STANDARD_PERCENT",
  "commission.minimumPercent": "COMMISSION_MINIMUM_PERCENT",
  "commission.loyaltyDiscountPerFullYear": "COMMISSION_LOYALTY_DISCOUNT_PER_FULL_YEAR",
  "delivery.startHour": "DELIVERY_START_HOUR",
  "delivery.endHour": "DELIVERY_END_HOUR",
  "delivery.cutoffTime": "DELIVERY_CUTOFF_TIME",
};

export function resolveRuntimeConfig(
  entries: RuntimeConfigEntry[],
  env: Record<string, string | undefined> = process.env,
): RuntimeConfig {
  const resolved = { ...env };

  for (const entry of entries) {
    if (!(entry.key in environmentKeys)) continue;

    if (typeof entry.value !== "string" && typeof entry.value !== "number") {
      throw new Error(`Config ${entry.key} must contain a string or number.`);
    }

    const key = entry.key as (typeof runtimeConfigKeys)[number];
    resolved[environmentKeys[key]] = String(entry.value);
  }

  return {
    shop: loadShopConfig(resolved),
    delivery: loadDeliveryConfig(resolved),
  };
}
