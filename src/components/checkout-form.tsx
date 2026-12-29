"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useCart } from "@/cart/cart-context";
import type { CheckoutPaymentMethod } from "@/checkout/validation";
import { calculateCartTotals, type CartConfig } from "@/commerce/cart";
import type { DeliveryWindow } from "@/commerce/delivery";
import { formatMoney } from "@/commerce/money";

type CustomerForm = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  postalCode: string;
  city: string;
};

const initialCustomer: CustomerForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  street: "",
  postalCode: "",
  city: "",
};

export function CheckoutForm({
  config,
  deliveryWindow,
}: {
  config: CartConfig;
  deliveryWindow: DeliveryWindow;
}) {
  const { items, hydrated } = useCart();
  const [customer, setCustomer] = useState<CustomerForm>(initialCustomer);
  const [method, setMethod] = useState<CheckoutPaymentMethod>("creditcard");
  const [deliveryConfirmed, setDeliveryConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const checkoutKeyRef = useRef<string | null>(null);
  const totals = calculateCartTotals(items, config);

  function resetCheckoutKey() {
    checkoutKeyRef.current = null;
    setError(null);
  }

  function updateCustomer(field: keyof CustomerForm, value: string) {
    setCustomer((current) => ({ ...current, [field]: value }));
    resetCheckoutKey();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    checkoutKeyRef.current ??= crypto.randomUUID();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customer: { ...customer, country: "DE" },
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          method,
          tourDate: deliveryWindow.tourDate,
          deliveryConfirmed,
          checkoutKey: checkoutKeyRef.current,
        }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        checkoutUrl?: string;
        error?: string;
      };

      if (!response.ok || !result.checkoutUrl) {
        throw new Error(
          result.error ?? "Der Checkout konnte nicht erstellt werden.",
        );
      }

      window.location.assign(result.checkoutUrl);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Der Checkout konnte nicht erstellt werden.",
      );
      setSubmitting(false);
    }
  }

  if (!hydrated) {
    return <p role="status">Warenkorb wird geladen …</p>;
  }

  if (items.length === 0) {
    return (
      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold">Dein Warenkorb ist leer</h2>
        <Link
          href="/produkte"
          className="mt-4 inline-block font-semibold text-green-900 underline underline-offset-4"
        >
          Produkte entdecken
        </Link>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-6">
        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="text-xl font-semibold">Lieferfenster bestätigen</h2>
          <p className="mt-3 text-lg font-bold text-green-900">
            Deine Lieferung: {deliveryWindow.weekday}, {deliveryWindow.timeLabel}
          </p>
          <p className="mt-1 text-stone-600">{deliveryWindow.dateLabel}</p>
          <p className="mt-2 text-sm text-stone-600">
            Bestellschluss: {deliveryWindow.cutoffLabel}
          </p>
          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl bg-green-50 p-4 text-sm leading-6">
            <input
              type="checkbox"
              required
              checked={deliveryConfirmed}
              onChange={(event) => {
                setDeliveryConfirmed(event.target.checked);
                resetCheckoutKey();
              }}
              className="mt-1 h-5 w-5 accent-green-800"
            />
            <span>Ich bestätige das Lieferfenster.</span>
          </label>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="text-xl font-semibold">Kundendaten</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Vorname
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                autoComplete="given-name"
                value={customer.firstName}
                onChange={(event) => updateCustomer("firstName", event.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700"
              />
            </label>
            <label className="text-sm font-medium">
              Nachname
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                autoComplete="family-name"
                value={customer.lastName}
                onChange={(event) => updateCustomer("lastName", event.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700"
              />
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              E-Mail-Adresse
              <input
                type="email"
                required
                autoComplete="email"
                value={customer.email}
                onChange={(event) => updateCustomer("email", event.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700"
              />
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Telefon (optional)
              <input
                type="tel"
                autoComplete="tel"
                value={customer.phone}
                onChange={(event) => updateCustomer("phone", event.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700"
              />
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Straße und Hausnummer
              <input
                type="text"
                required
                minLength={3}
                autoComplete="street-address"
                value={customer.street}
                onChange={(event) => updateCustomer("street", event.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700"
              />
            </label>
            <label className="text-sm font-medium">
              Postleitzahl
              <input
                type="text"
                required
                inputMode="numeric"
                pattern="[0-9]{5}"
                autoComplete="postal-code"
                value={customer.postalCode}
                onChange={(event) => updateCustomer("postalCode", event.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700"
              />
            </label>
            <label className="text-sm font-medium">
              Ort
              <input
                type="text"
                required
                minLength={2}
                autoComplete="address-level2"
                value={customer.city}
                onChange={(event) => updateCustomer("city", event.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700"
              />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="text-xl font-semibold">Zahlart</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-stone-300 p-4 has-[:checked]:border-green-700 has-[:checked]:bg-green-50">
              <input
                type="radio"
                name="payment-method"
                value="creditcard"
                checked={method === "creditcard"}
                onChange={() => {
                  setMethod("creditcard");
                  resetCheckoutKey();
                }}
                className="h-5 w-5 accent-green-800"
              />
              <span className="font-semibold">Kreditkarte</span>
            </label>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-stone-300 p-4 has-[:checked]:border-green-700 has-[:checked]:bg-green-50">
              <input
                type="radio"
                name="payment-method"
                value="klarna"
                checked={method === "klarna"}
                onChange={() => {
                  setMethod("klarna");
                  resetCheckoutKey();
                }}
                className="h-5 w-5 accent-green-800"
              />
              <span className="font-semibold">Klarna (Später zahlen)</span>
            </label>
          </div>
          {method === "klarna" ? (
            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              Klarna prüft jede Zahlung individuell. Ein Später-zahlen-Kauf ist
              daher nicht garantiert. Es gelten die Bedingungen von Klarna.
            </p>
          ) : null}
        </section>
      </div>

      <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-6 lg:sticky lg:top-6">
        <h2 className="text-xl font-semibold">Deine Bestellung</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {items.map((item) => (
            <li key={item.productId} className="flex justify-between gap-3">
              <span>
                {item.quantity} × {item.name}
              </span>
              <span>
                {formatMoney(item.priceCents * item.quantity, config.currency)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-3 border-t border-stone-200 pt-4 text-sm">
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
          <div className="flex justify-between gap-4 text-lg font-bold">
            <dt>Gesamt</dt>
            <dd>{formatMoney(totals.totalCents, config.currency)}</dd>
          </div>
        </dl>
        {!totals.isMinimumMet ? (
          <p role="status" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm">
            Der Mindestbestellwert ist noch nicht erreicht.
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-900">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={
            submitting || !totals.isMinimumMet || items.length === 0
          }
          className="mt-5 min-h-11 w-full rounded-full bg-green-800 px-4 py-2 font-semibold text-white hover:bg-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
        >
          {submitting ? "Checkout wird erstellt …" : "Zahlungspflichtig bestellen"}
        </button>
        <p className="mt-3 text-xs leading-5 text-stone-500">
          Preise und Verfügbarkeit werden beim Absenden serverseitig erneut
          geprüft.
        </p>
      </aside>
    </form>
  );
}
