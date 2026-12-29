import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { loadDeliveryConfig } from "@/config/delivery";
import { loadShopConfig } from "@/config/shop";
import { getNextDeliveryWindow } from "@/commerce/delivery";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kasse",
  description: "Kundendaten, Lieferfenster und Zahlart bestätigen.",
};

export default function CheckoutPage() {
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
        Sicher bestellen
      </p>
      <h1 className="mb-8 mt-2 text-4xl font-bold">Kasse</h1>
      <input type="hidden" name="tourDate" value={deliveryWindow.tourDate} />
      <CheckoutForm config={cartConfig} deliveryWindow={deliveryWindow} />
    </div>
  );
}
