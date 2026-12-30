import type { Metadata } from "next";
import { AdminSettingsForm } from "@/components/admin-settings-form";
import { getRuntimeConfig } from "@/config/runtime";

export const metadata: Metadata = { title: "Shop-Einstellungen" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; reset?: string }>;
}) {
  const [{ saved, reset }, { shop, delivery }] = await Promise.all([
    searchParams,
    getRuntimeConfig(),
  ]);
  const cutoffTime = `${String(delivery.cutoffHour).padStart(2, "0")}:${String(delivery.cutoffMinute).padStart(2, "0")}`;

  return (
    <div className="max-w-5xl">
      <h1 className="text-3xl font-bold">Einstellungen</h1>
      <p className="mt-2 text-stone-600">Datenbankwerte haben Vorrang vor den Umgebungsvariablen und gelten nach dem Speichern sofort für neue Checkouts.</p>
      {saved ? <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-green-900">Die Einstellungen wurden gespeichert.</p> : null}
      {reset ? <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-green-900">Die Datenbank-Overrides wurden entfernt.</p> : null}
      <AdminSettingsForm settings={{
        minimumOrderValueCents: shop.minimumOrderValueCents,
        deliveryFeeCents: shop.deliveryFeeCents,
        freeDeliveryFromCents: shop.freeDeliveryFromCents,
        currency: shop.currency,
        standardCommissionPercent: shop.standardCommissionPercent,
        minimumCommissionPercent: shop.minimumCommissionPercent,
        loyaltyDiscountPerFullYear: shop.loyaltyDiscountPerFullYear,
        startHour: delivery.startHour,
        endHour: delivery.endHour,
        cutoffTime,
      }} />
    </div>
  );
}
