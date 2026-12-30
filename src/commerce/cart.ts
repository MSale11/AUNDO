export type CartProduct = {
  productId: string;
  merchantId: string;
  merchantName: string;
  merchantSlug: string;
  name: string;
  priceCents: number;
  unit: string;
  imageUrl: string | null;
};

export type CartItem = CartProduct & {
  quantity: number;
};

export type CartLine = {
  priceCents: number;
  quantity: number;
};

export type CartConfig = {
  minimumOrderValueCents: number;
  deliveryFeeCents: number;
  freeDeliveryFromCents: number;
  currency: string;
};

export type CartTotals = {
  itemCount: number;
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  remainingToMinimumCents: number;
  isMinimumMet: boolean;
  isFreeDelivery: boolean;
};

export function calculateCartTotals(
  lines: CartLine[],
  config: CartConfig,
): CartTotals {
  let itemCount = 0;
  let subtotalCents = 0;

  for (const line of lines) {
    if (
      !Number.isInteger(line.priceCents) ||
      line.priceCents < 0 ||
      !Number.isInteger(line.quantity) ||
      line.quantity < 0
    ) {
      throw new Error("Cart lines contain invalid prices or quantities.");
    }

    itemCount += line.quantity;
    subtotalCents += line.priceCents * line.quantity;
  }

  const isFreeDelivery =
    subtotalCents > 0 && subtotalCents >= config.freeDeliveryFromCents;
  const deliveryFeeCents =
    subtotalCents === 0 || isFreeDelivery ? 0 : config.deliveryFeeCents;

  return {
    itemCount,
    subtotalCents,
    deliveryFeeCents,
    totalCents: subtotalCents + deliveryFeeCents,
    remainingToMinimumCents: Math.max(
      config.minimumOrderValueCents - subtotalCents,
      0,
    ),
    isMinimumMet: subtotalCents >= config.minimumOrderValueCents,
    isFreeDelivery,
  };
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;

  return (
    isNonEmptyString(item.productId) &&
    isNonEmptyString(item.merchantId) &&
    isNonEmptyString(item.merchantName) &&
    isNonEmptyString(item.merchantSlug) &&
    isNonEmptyString(item.name) &&
    isNonEmptyString(item.unit) &&
    (typeof item.imageUrl === "string" || item.imageUrl === null) &&
    typeof item.priceCents === "number" &&
    Number.isInteger(item.priceCents) &&
    item.priceCents >= 0 &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );
}

export function parseCartItems(raw: string | null): CartItem[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isCartItem).map((item) => ({
      productId: item.productId,
      merchantId: item.merchantId,
      merchantName: item.merchantName,
      merchantSlug: item.merchantSlug,
      name: item.name,
      priceCents: item.priceCents,
      unit: item.unit,
      imageUrl: item.imageUrl,
      quantity: item.quantity,
    }));
  } catch {
    return [];
  }
}
