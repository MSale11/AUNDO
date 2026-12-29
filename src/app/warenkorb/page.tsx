import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { loadDeliveryConfig } from "@/config/delivery";
import { loadShopConfig } from "@/config/shop";
import { getNextDeliveryWindow } from "@/commerce/delivery";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Warenkorb",
  description: "Warenkorb mit Gebühren, Mindestbestellwert und Lieferfenster.",
};

export default function CartPage() {
  const shopConfig = loadShopConfig();
  const deliveryWindow = getNextDeliveryWindow(
    new Date(),
    loadDeliveryConfig(),
  );
  const cartConfig = {
    minimumOrderValueCents: shopConfig.minimumOrderValueCents,
    deliveryFeeCents: shopConfig.deliveryFeeCents,
    freeDeliveryFromCents: shopConfig.freeDeliveryFromCents,
    currency: shopConfig.currency,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-green-800">
        Gebündelt bestellen
      </p>
      <h1 className="mb-8 mt-2 text-4xl font-bold">Dein Warenkorb</h1>
      <CartView config={cartConfig} deliveryWindow={deliveryWindow} />
    </div>
  );
}
