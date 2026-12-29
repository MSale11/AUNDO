import { notFound } from "next/navigation";
import { formatMoney } from "@/commerce/money";
import {
  areMockServicesEnabled,
  getPaymentProviderName,
} from "@/payments/config";
import { getMockPaymentRecord } from "@/payments/mock";

export const dynamic = "force-dynamic";

export default async function MockPaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (getPaymentProviderName() !== "mock" || !areMockServicesEnabled()) {
    notFound();
  }

  const { id } = await params;
  let payment;

  try {
    payment = getMockPaymentRecord(id);
  } catch {
    notFound();
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-800">
          Nur für automatisierte Tests
        </p>
        <h1 className="mt-2 text-3xl font-bold">Mock-Zahlung</h1>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt>Bestellung</dt>
            <dd className="font-semibold">{payment.orderNumber}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Zahlart</dt>
            <dd>{payment.method === "klarna" ? "Klarna" : "Kreditkarte"}</dd>
          </div>
          <div className="flex justify-between gap-4 text-lg font-bold">
            <dt>Betrag</dt>
            <dd>{formatMoney(payment.amountCents, payment.currency)}</dd>
          </div>
        </dl>
        <div className="mt-8 grid gap-3">
          <form action={`/mock-payment/${payment.id}/complete`} method="post">
            <button
              type="submit"
              className="min-h-11 w-full rounded-full bg-green-800 px-4 py-2 font-semibold text-white hover:bg-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
            >
              Zahlung erfolgreich
            </button>
          </form>
          <form action={`/mock-payment/${payment.id}/cancel`} method="post">
            <button
              type="submit"
              className="min-h-11 w-full rounded-full border border-stone-300 px-4 py-2 font-semibold hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
            >
              Zahlung abbrechen
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
