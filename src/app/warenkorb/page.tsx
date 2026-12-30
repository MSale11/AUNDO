import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { PageHeader } from "@/components/page-header";
import { getRuntimeConfig } from "@/config/runtime";
import { getNextDeliveryWindow } from "@/commerce/delivery";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Warenkorb",
  description: "Warenkorb mit Gebühren, Mindestbestellwert und Lieferfenster.",
};

export default async function CartPage() {
  const { shop: shopConfig, delivery: deliveryConfig } = await getRuntimeConfig();
  const deliveryWindow = getNextDeliveryWindow(
    new Date(),
    deliveryConfig,
  );
  const cartConfig = {
    minimumOrderValueCents: shopConfig.minimumOrderValueCents,
    deliveryFeeCents: shopConfig.deliveryFeeCents,
    freeDeliveryFromCents: shopConfig.freeDeliveryFromCents,
    currency: shopConfig.currency,
  };

  return (
    <div className="container-shell py-10 sm:py-12">
      <PageHeader
        eyebrow="Deine Auswahl"
        title="Dein Warenkorb"
        description="Alle Produkte deiner regionalen Händler in einer gemeinsamen Bestellung."
      />
      <CartView config={cartConfig} deliveryWindow={deliveryWindow} />
    </div>
  );
}
