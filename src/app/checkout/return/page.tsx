import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { OrderStatus, ConfirmationEmailStatus } from "@prisma/client";
import { formatMoney } from "@/commerce/money";
import { Eyebrow } from "@/components/eyebrow";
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
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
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
      <section className="card-shell p-6 text-center sm:p-8">
        <div className={`mx-auto grid h-20 w-20 place-items-center rounded-full text-3xl font-extrabold ${confirmed ? "bg-brand-100 text-brand-800" : "bg-honey-soft text-amber-900"}`} aria-hidden="true">
          {confirmed ? "✓" : "!"}
        </div>
        <div className="mt-6">
          <Eyebrow>Bestellung {order.orderNumber}</Eyebrow>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-brand-950">{content.title}</h1>
        <p className="mt-4 leading-7 text-muted">{content.description}</p>

        <dl className="mt-6 space-y-3 border-t border-line pt-5 text-left text-sm text-muted">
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

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/produkte"
            className="button-primary"
          >
            Weiter einkaufen
          </Link>
          <Link
            href="/warenkorb"
            className="button-secondary"
          >
            Zum Warenkorb
          </Link>
        </div>
      </section>
    </div>
  );
}
