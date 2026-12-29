"use client";

import Link from "next/link";
import { useCart } from "@/cart/cart-context";
import { calculateCartTotals, type CartConfig } from "@/commerce/cart";
import type { DeliveryWindow } from "@/commerce/delivery";
import { formatMoney } from "@/commerce/money";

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

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-6">
        <section
          aria-labelledby="delivery-heading"
          data-testid="delivery-window"
          className="rounded-2xl bg-green-800 p-6 text-white"
        >
          <h2 id="delivery-heading" className="text-lg font-semibold">
            Dein Lieferfenster
          </h2>
          <p className="mt-2 text-xl font-bold">
            Deine Lieferung: {deliveryWindow.weekday},{" "}
            {deliveryWindow.timeLabel}
          </p>
          <p className="mt-1">{deliveryWindow.dateLabel}</p>
          <p className="mt-3 text-sm text-green-100">
            Bestellschluss: {deliveryWindow.cutoffLabel}
          </p>
        </section>

        {!hydrated ? (
          <p role="status" className="rounded-2xl bg-white p-6">
            Warenkorb wird geladen …
          </p>
        ) : items.length === 0 ? (
          <section className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-xl font-semibold">Dein Warenkorb ist leer</h2>
            <p className="mt-2 text-stone-600">
              Entdecke Produkte von mehreren Händlern aus der Region.
            </p>
            <Link
              href="/produkte"
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-green-800 px-5 py-2 font-semibold text-white hover:bg-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
            >
              Produkte entdecken
            </Link>
          </section>
        ) : (
          <section aria-labelledby="cart-items-heading">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 id="cart-items-heading" className="text-xl font-semibold">
                Deine Artikel
              </h2>
              <button
                type="button"
                onClick={clearCart}
                className="min-h-11 rounded-full px-3 py-2 text-sm text-stone-600 underline hover:text-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
              >
                Warenkorb leeren
              </button>
            </div>
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="rounded-2xl border border-stone-200 bg-white p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <Link
                        href={`/haendler/${item.merchantSlug}#sortiment`}
                        className="text-sm text-stone-600 underline hover:text-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                      >
                        {item.merchantName}
                      </Link>
                      <h3 className="mt-1 text-lg font-semibold">{item.name}</h3>
                      <p className="text-sm text-stone-600">
                        {formatMoney(item.priceCents, config.currency)} /{" "}
                        {item.unit}
                      </p>
                    </div>
                    <p className="font-bold">
                      {formatMoney(
                        item.priceCents * item.quantity,
                        config.currency,
                      )}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Menge von ${item.name} verringern`}
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      className="min-h-11 min-w-11 rounded-full border border-stone-300 px-3 py-2 text-lg hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                    >
                      −
                    </button>
                    <span
                      aria-label={`Menge: ${item.quantity}`}
                      className="min-w-8 text-center font-semibold"
                    >
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Menge von ${item.name} erhöhen`}
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      className="min-h-11 min-w-11 rounded-full border border-stone-300 px-3 py-2 text-lg hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="min-h-11 rounded-full px-3 py-2 text-sm text-red-800 underline hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
                    >
                      Entfernen
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-6 lg:sticky lg:top-6">
        <h2 className="text-xl font-semibold">Zusammenfassung</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt>Warenwert</dt>
            <dd>{formatMoney(totals.subtotalCents, config.currency)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Liefergebühr</dt>
            <dd>
              {totals.deliveryFeeCents === 0
                ? "Kostenlos"
                : formatMoney(totals.deliveryFeeCents, config.currency)}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-stone-200 pt-3 text-lg font-bold">
            <dt>Gesamt</dt>
            <dd>{formatMoney(totals.totalCents, config.currency)}</dd>
          </div>
        </dl>
        <div
          role="status"
          className="mt-5 rounded-xl bg-stone-100 p-4 text-sm leading-6"
        >
          {totals.remainingToMinimumCents > 0 ? (
            <p>
              Noch {formatMoney(totals.remainingToMinimumCents, config.currency)}{" "}
              bis zum Mindestbestellwert von{" "}
              {formatMoney(config.minimumOrderValueCents, config.currency)}.
            </p>
          ) : (
            <p>Mindestbestellwert erreicht.</p>
          )}
          {totals.subtotalCents > 0 && !totals.isFreeDelivery ? (
            <p className="mt-2">
              Noch {formatMoney(config.freeDeliveryFromCents - totals.subtotalCents, config.currency)} bis zur Portofrei-Grenze.
            </p>
          ) : null}
          {totals.isFreeDelivery ? <p className="mt-2">Portofrei erreicht.</p> : null}
        </div>
        {totals.isMinimumMet ? (
          <Link
            href="/kasse"
            className="mt-5 flex min-h-11 w-full items-center justify-center rounded-full bg-green-800 px-4 py-2 font-semibold text-white hover:bg-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
          >
            Zur Kasse
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="mt-5 min-h-11 w-full cursor-not-allowed rounded-full bg-stone-300 px-4 py-2 font-semibold text-stone-600"
          >
            Mindestbestellwert noch nicht erreicht
          </button>
        )}
      </aside>
    </div>
  );
}
