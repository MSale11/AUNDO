import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { OrderStatus, ConfirmationEmailStatus } from "@prisma/client";
import { formatMoney } from "@/commerce/money";
import { ReturnCartCleanup } from "@/components/return-cart-cleanup";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bestellstatus",
};

const statusContent: Record<OrderStatus, { title: string; description: string }> = {
  [OrderStatus.PENDING_PAYMENT]: {
    title: "Zahlung noch offen",
    description: "Die Zahlung wurde noch nicht bestätigt. Dein Warenkorb bleibt erhalten.",
  },
  [OrderStatus.PAID]: {
    title: "Zahlung erfolgreich",
    description: "Vielen Dank! Deine Zahlung ist eingegangen und die Bestellung ist bestätigt.",
  },
  [OrderStatus.ACCEPTED]: {
    title: "Bestellung angenommen",
    description: "Die Zahlung wurde akzeptiert. Deine Bestellung ist bestätigt.",
  },
  [OrderStatus.PAYMENT_FAILED]: {
    title: "Zahlung fehlgeschlagen",
    description: "Die Zahlung konnte nicht durchgeführt werden. Dein Warenkorb bleibt erhalten.",
  },
  [OrderStatus.CANCELLED]: {
    title: "Zahlung abgebrochen",
    description: "Du hast die Zahlung abgebrochen. Dein Warenkorb bleibt erhalten.",
  },
  [OrderStatus.REFUNDED]: {
    title: "Zahlung erstattet",
    description: "Die Zahlung wurde erstattet.",
  },
};

const deliveryFormatter = new Intl.DateTimeFormat("de-DE", {
  timeZone: "Europe/Berlin",
  weekday: "long",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export default async function CheckoutReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ orderNumber?: string | string[] }>;
}) {
  const { orderNumber: value } = await searchParams;
  const orderNumber = Array.isArray(value) ? value[0] : value;

  if (!orderNumber) {
    notFound();
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, tourday: true, confirmationEmail: true },
  });

  if (!order) {
    notFound();
  }

  const content = statusContent[order.status];
  const confirmed =
    order.status === OrderStatus.PAID || order.status === OrderStatus.ACCEPTED;
  const nonce = (await headers()).get("x-nonce");

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      {confirmed ? (
        <>
          <script
            id="clear-cart-after-payment"
            nonce={nonce ?? undefined}
            dangerouslySetInnerHTML={{
              __html: `window.localStorage.removeItem("sales-fce-cart-v1");`,
            }}
          />
          <ReturnCartCleanup enabled />
        </>
      ) : null}
      <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-green-800">
          Bestellung {order.orderNumber}
        </p>
        <h1 className="mt-2 text-4xl font-bold">{content.title}</h1>
        <p className="mt-4 leading-7 text-stone-600">{content.description}</p>

        <dl className="mt-6 space-y-3 border-t border-stone-200 pt-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt>Gesamtbetrag</dt>
            <dd className="font-bold">
              {formatMoney(order.totalCents, order.currency)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Lieferfenster</dt>
            <dd className="text-right">
              {deliveryFormatter.format(order.tourday.deliveryStart)}–{" "}
              {deliveryFormatter.format(order.tourday.deliveryEnd)} Uhr
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Bestellbestätigung</dt>
            <dd className="text-right">
              {order.confirmationEmail?.status === ConfirmationEmailStatus.SENT
                ? "Per E-Mail versendet"
                : order.confirmationEmail?.status === ConfirmationEmailStatus.FAILED
                  ? "Versand fehlgeschlagen; ein erneuter Versuch ist vorgesehen"
                  : confirmed
                    ? "Wird vorbereitet"
                    : "Noch nicht vorgesehen"}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/produkte"
            className="inline-flex min-h-11 items-center rounded-full bg-green-800 px-5 py-2 font-semibold text-white hover:bg-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
          >
            Weiter einkaufen
          </Link>
          <Link
            href="/warenkorb"
            className="inline-flex min-h-11 items-center rounded-full border border-stone-300 px-5 py-2 font-semibold hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
          >
            Zum Warenkorb
          </Link>
        </div>
      </section>
    </div>
  );
}
