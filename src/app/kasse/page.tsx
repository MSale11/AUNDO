import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { PageHeader } from "@/components/page-header";
import { getRuntimeConfig } from "@/config/runtime";
import { getNextDeliveryWindow } from "@/commerce/delivery";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kasse",
  description: "Kundendaten, Lieferfenster und Zahlart bestätigen.",
};

export default async function CheckoutPage() {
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
        eyebrow="Fast geschafft"
        title="Kasse"
        description="Prüfe deine Lieferdaten, bestätige das Lieferfenster und wähle deine Zahlungsart."
      />
      <input type="hidden" name="tourDate" value={deliveryWindow.tourDate} />
      <CheckoutForm config={cartConfig} deliveryWindow={deliveryWindow} />
    </div>
  );
}
