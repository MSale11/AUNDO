import type { Metadata } from "next";
import Link from "next/link";
import {
  BillingValidationError,
  type MerchantBillingResult,
} from "@/admin/billing";
import { formatAdminDate } from "@/admin/format";
import { formatMoney } from "@/commerce/money";
import { prisma } from "@/lib/prisma";
import { calculateMerchantBillingForMonth } from "@/server/billing";

export const metadata: Metadata = { title: "Händlerabrechnung" };
export const dynamic = "force-dynamic";

function currentMonth(): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  return `${year}-${month}`;
}

export default async function AdminBillingPage({
  searchParams,
}: {
  searchParams: Promise<{ merchantId?: string; month?: string }>;
}) {
  const [{ merchantId, month }, merchants] = await Promise.all([
    searchParams,
    prisma.merchant.findMany({ orderBy: { name: "asc" } }),
  ]);
  const selectedMonth = month || currentMonth();
  let billing: MerchantBillingResult | null = null;
  let error: string | null = null;

  if (merchantId && month) {
    try {
      billing = await calculateMerchantBillingForMonth(merchantId, month);
      if (!billing) error = "Der gewählte Händler wurde nicht gefunden.";
    } catch (caught) {
      if (caught instanceof BillingValidationError) {
        error = caught.message;
      } else {
        throw caught;
      }
    }
  }

  return (
    <div className="max-w-5xl">
      <h1 className="text-3xl font-bold">Händlerabrechnung</h1>
      <p className="mt-2 leading-7 text-stone-600">Monatlicher CSV-Entwurf für sevDesk. Berücksichtigt werden ausschließlich PAID-Bestellungen nach Lieferdatum. ACCEPTED (Klarna vor Capture), stornierte und erstattete Bestellungen sind ausgenommen.</p>
      <section className="mt-5 rounded-xl bg-blue-50 p-4 text-sm leading-6 text-blue-950">
        <p><strong>Abrechnungsregeln:</strong> Brutto-Warenumsatz aus Bestellpositionen ohne Liefergebühr; die Liefergebühr verbleibt bei Sale’s FCE. Die 0-%-Testphase umfasst den Startmonat und die zwei folgenden Kalendermonate. Danach gilt der Händlersatz abzüglich 1 Prozentpunkt je vollem Treuejahr am Monatsende, mindestens die konfigurierte Untergrenze. Die Provision wird kaufmännisch auf Cent gerundet und am 10. des Folgemonats fällig.</p>
      </section>
      <form method="get" className="mt-6 grid items-end gap-4 rounded-2xl border border-stone-200 bg-white p-6 sm:grid-cols-[1fr_14rem_auto]">
        <label className="text-sm font-medium">Händler
          <select name="merchantId" aria-label="Händler" required defaultValue={merchantId ?? ""} className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2">
            <option value="" disabled>Händler auswählen</option>
            {merchants.map((merchant) => <option key={merchant.id} value={merchant.id}>{merchant.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">Abrechnungsmonat
          <input type="month" name="month" required defaultValue={selectedMonth} className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2" />
        </label>
        <button type="submit" className="min-h-11 rounded-full bg-green-800 px-5 py-2 font-semibold text-white hover:bg-green-900">Vorschau</button>
      </form>
      {error ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-800">{error}</p> : null}
      {billing ? (
        <section data-testid="billing-preview" className="mt-6 rounded-2xl border border-stone-200 bg-white p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div><h2 className="text-2xl font-semibold">{billing.merchantName}</h2><p className="mt-1 text-stone-600">{billing.month} · {billing.orderCount} bezahlte Bestellungen</p></div>
            <Link href={`/admin/abrechnung/csv?merchantId=${encodeURIComponent(billing.merchantId)}&month=${encodeURIComponent(billing.month)}`} className="inline-flex min-h-11 items-center justify-center rounded-full bg-green-800 px-5 py-2 font-semibold text-white hover:bg-green-900">CSV exportieren</Link>
          </div>
          {billing.isTestPhase ? <p className="mt-4 rounded-xl bg-green-50 p-3 font-semibold text-green-900">0-%-Testphase aktiv</p> : null}
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-stone-100 p-4"><dt className="text-sm text-stone-600">Warenumsatz brutto</dt><dd className="mt-2 text-2xl font-bold">{formatMoney(billing.revenueCents)}</dd></div>
            <div className="rounded-xl bg-stone-100 p-4"><dt className="text-sm text-stone-600">Provisionssatz</dt><dd className="mt-2 text-2xl font-bold">{billing.commissionPercent.toFixed(2).replace(".", ",")} %</dd></div>
            <div className="rounded-xl bg-stone-100 p-4"><dt className="text-sm text-stone-600">Provision</dt><dd className="mt-2 text-2xl font-bold">{formatMoney(billing.commissionCents)}</dd></div>
            <div className="rounded-xl bg-green-100 p-4"><dt className="text-sm text-green-900">Auszahlungsbetrag</dt><dd className="mt-2 text-2xl font-bold text-green-950">{formatMoney(billing.payoutCents)}</dd></div>
          </dl>
          <p className="mt-5 text-sm text-stone-600">Fällig am {formatAdminDate(billing.dueDate)} · Berücksichtigte Treuejahre: {billing.loyaltyYears}. Der Export aktualisiert nur einen Abrechnungsentwurf.</p>
        </section>
      ) : null}
    </div>
  );
}
