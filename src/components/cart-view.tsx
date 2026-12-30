"use client";

import Link from "next/link";
import { useCart } from "@/cart/cart-context";
import { calculateCartTotals, type CartConfig } from "@/commerce/cart";
import type { DeliveryWindow } from "@/commerce/delivery";
import { formatMoney } from "@/commerce/money";
import { ProductVisual } from "@/components/product-visual";

function ProgressMeter({
  label,
  currentCents,
  targetCents,
  remainingText,
  successText,
}: {
  label: string;
  currentCents: number;
  targetCents: number;
  remainingText: string;
  successText: string;
}) {
  const percentage = targetCents > 0
    ? Math.min(100, Math.round((currentCents / targetCents) * 100))
    : 100;
  const reached = currentCents > 0 && currentCents >= targetCents;

  return (
    <div className="border-y border-line py-4">
      <div className="flex justify-between gap-3 text-xs font-semibold text-muted">
        <span>{label}</span>
        <span>{percentage} %</span>
      </div>
      <progress
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        value={percentage}
        max={100}
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200 [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-brand-700 [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-stone-200 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-brand-700"
      />
      <p className="mt-2 text-xs leading-5 text-muted">
        {reached ? successText : remainingText}
      </p>
    </div>
  );
}

export function CartView({
  config,
  deliveryWindow,
}: {
  config: CartConfig;
  deliveryWindow: DeliveryWindow;
}) {
  const {
    items,
    hydrated,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const totals = calculateCartTotals(items, config);

  const deliveryCard = (
    <section
      aria-labelledby="delivery-heading"
      data-testid="delivery-window"
      className="rounded-3xl border border-brand-100 bg-brand-50 p-5 sm:p-6"
    >
      <h2 id="delivery-heading" className="flex items-center gap-2 text-lg font-bold text-brand-950">
        <span aria-hidden="true">↗</span> Dein Lieferfenster
      </h2>
      <p className="mt-3 text-xl font-extrabold text-brand-950">
        Deine Lieferung: {deliveryWindow.weekday},{" "}
        {deliveryWindow.timeLabel}
      </p>
      <p className="mt-1 text-sm text-muted">{deliveryWindow.dateLabel}</p>
      <p className="mt-3 text-sm text-muted">
        Bestellschluss: {deliveryWindow.cutoffLabel}
      </p>
    </section>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        {!hydrated ? (
          <p role="status" className="card-shell p-6">Warenkorb wird geladen …</p>
        ) : items.length === 0 ? (
          <section className="rounded-3xl border border-dashed border-stone-300 bg-white/60 p-8 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-100 text-2xl text-brand-900" aria-hidden="true">○</div>
            <h2 className="mt-5 text-xl font-bold text-brand-950">Dein Warenkorb ist leer</h2>
            <p className="mt-2 text-muted">
              Entdecke Produkte von mehreren Händlern aus der Region.
            </p>
            <Link href="/produkte" className="button-primary mt-5">
              Produkte entdecken
            </Link>
          </section>
        ) : (
          <section aria-labelledby="cart-items-heading">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 id="cart-items-heading" className="text-xl font-bold text-brand-950">
                Deine Artikel
              </h2>
              <button
                type="button"
                onClick={clearCart}
                className="text-link inline-flex min-h-11 items-center text-sm"
              >
                Warenkorb leeren
              </button>
            </div>
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.productId} className="card-shell p-4 sm:p-5">
                  <div className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-4 sm:grid-cols-[5rem_minmax(0,1fr)_auto]">
                    <ProductVisual
                      name={item.name}
                      imageUrl={item.imageUrl}
                      decorative
                      className="h-16 w-16 rounded-2xl sm:h-20 sm:w-20"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/haendler/${item.merchantSlug}#sortiment`}
                        className="text-sm text-muted underline decoration-stone-300 underline-offset-4 hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
                      >
                        {item.merchantName}
                      </Link>
                      <h3 className="mt-1 text-lg font-bold text-brand-950">{item.name}</h3>
                      <p className="mt-1 text-sm text-muted">
                        {formatMoney(item.priceCents, config.currency)} / {item.unit}
                      </p>
                    </div>
                    <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end">
                      <div className="inline-flex items-center rounded-full border border-stone-300 bg-white">
                        <button
                          type="button"
                          aria-label={`Menge von ${item.name} verringern`}
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="grid h-11 w-11 place-items-center rounded-full text-lg text-brand-900 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
                        >
                          −
                        </button>
                        <span
                          aria-label={`Menge: ${item.quantity}`}
                          className="min-w-8 text-center text-sm font-bold"
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Menge von ${item.name} erhöhen`}
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="grid h-11 w-11 place-items-center rounded-full text-lg text-brand-900 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
                        >
                          +
                        </button>
                      </div>
                      <p className="font-extrabold text-brand-950">
                        {formatMoney(item.priceCents * item.quantity, config.currency)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="inline-flex min-h-11 items-center px-2 text-sm text-muted underline decoration-stone-300 underline-offset-4 hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
                      >
                        Entfernen
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
        {deliveryCard}
      </div>

      <aside className="card-shell h-fit p-6 lg:sticky lg:top-28">
        <h2 className="text-xl font-bold text-brand-950">Zusammenfassung</h2>
        <dl className="mt-4 space-y-3 text-sm text-muted">
          <div className="flex justify-between gap-4">
            <dt>Warenwert</dt>
            <dd className="font-semibold text-ink">{formatMoney(totals.subtotalCents, config.currency)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Liefergebühr</dt>
            <dd className="font-semibold text-ink">
              {totals.deliveryFeeCents === 0
                ? "Kostenlos"
                : formatMoney(totals.deliveryFeeCents, config.currency)}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-line pt-4 text-lg font-extrabold text-brand-950">
            <dt>Gesamt</dt>
            <dd>{formatMoney(totals.totalCents, config.currency)}</dd>
          </div>
        </dl>
        <div role="status" className="my-5 space-y-4">
          <ProgressMeter
            label={`Mindestbestellwert ${formatMoney(config.minimumOrderValueCents, config.currency)}`}
            currentCents={totals.subtotalCents}
            targetCents={config.minimumOrderValueCents}
            remainingText={`Noch ${formatMoney(totals.remainingToMinimumCents, config.currency)} bis zum Mindestbestellwert von ${formatMoney(config.minimumOrderValueCents, config.currency)}.`}
            successText="Mindestbestellwert erreicht."
          />
          {totals.subtotalCents > 0 ? (
            <ProgressMeter
              label={`Portofrei ab ${formatMoney(config.freeDeliveryFromCents, config.currency)}`}
              currentCents={totals.subtotalCents}
              targetCents={config.freeDeliveryFromCents}
              remainingText={`Noch ${formatMoney(Math.max(0, config.freeDeliveryFromCents - totals.subtotalCents), config.currency)} bis zur Portofrei-Grenze.`}
              successText="Portofrei erreicht."
            />
          ) : null}
        </div>
        {totals.isMinimumMet ? (
          <Link href="/kasse" className="button-primary mt-5 w-full">
            Zur Kasse <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="button-primary mt-5 w-full"
          >
            Mindestbestellwert noch nicht erreicht
          </button>
        )}
        <p className="mt-3 text-center text-xs leading-5 text-muted">
          Preise und Verfügbarkeit werden im Checkout serverseitig erneut geprüft.
        </p>
      </aside>
    </div>
  );
}
