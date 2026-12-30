import { notFound } from "next/navigation";
import { formatMoney } from "@/commerce/money";
import { Eyebrow } from "@/components/eyebrow";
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
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <section className="card-shell p-6 sm:p-8">
        <Eyebrow>Nur für automatisierte Tests</Eyebrow>
        <h1 className="text-3xl font-extrabold text-brand-950">Mock-Zahlung</h1>
        <dl className="mt-6 space-y-3 text-sm text-muted">
          <div className="flex justify-between gap-4">
            <dt>Bestellung</dt>
            <dd className="font-semibold text-ink">{payment.orderNumber}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Zahlart</dt>
            <dd>{payment.method === "klarna" ? "Klarna" : "Kreditkarte"}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-line pt-4 text-lg font-extrabold text-brand-950">
            <dt>Betrag</dt>
            <dd>{formatMoney(payment.amountCents, payment.currency)}</dd>
          </div>
        </dl>
        <div className="mt-8 grid gap-3">
          <form action={`/mock-payment/${payment.id}/complete`} method="post">
            <button type="submit" className="button-primary w-full">
              Zahlung erfolgreich
            </button>
          </form>
          <form action={`/mock-payment/${payment.id}/cancel`} method="post">
            <button type="submit" className="button-secondary w-full">
              Zahlung abbrechen
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
