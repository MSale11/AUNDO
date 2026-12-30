"use client";

import { useActionState } from "react";
import { resetSettings, saveSettings, type AdminActionState } from "@/admin/actions";
import type { SettingsInput } from "@/admin/settings";

const initialState: AdminActionState = { error: null };
const inputClass = "mt-1 min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700";

function money(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function AdminSettingsForm({ settings }: { settings: SettingsInput }) {
  const [state, formAction, pending] = useActionState(saveSettings, initialState);

  return (
    <div className="mt-6 space-y-6">
      <form action={formAction} className="space-y-6">
        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="text-xl font-semibold">Bestellwert und Lieferung</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <label className="text-sm font-medium">Mindestbestellwert in €
              <input type="number" name="minimumOrderValue" required min={0} max={1000000} step="0.01" defaultValue={money(settings.minimumOrderValueCents)} className={inputClass} />
            </label>
            <label className="text-sm font-medium">Liefergebühr in €
              <input type="number" name="deliveryFee" required min={0} max={1000000} step="0.01" defaultValue={money(settings.deliveryFeeCents)} className={inputClass} />
            </label>
            <label className="text-sm font-medium">Portofrei ab in €
              <input type="number" name="freeDeliveryFrom" required min={0} max={1000000} step="0.01" defaultValue={money(settings.freeDeliveryFromCents)} className={inputClass} />
            </label>
            <label className="text-sm font-medium">Währung
              <input name="currency" required minLength={3} maxLength={3} defaultValue={settings.currency} className={inputClass} />
            </label>
            <label className="text-sm font-medium">Lieferbeginn (Stunde)
              <input type="number" name="startHour" required min={0} max={23} step={1} defaultValue={settings.startHour} className={inputClass} />
            </label>
            <label className="text-sm font-medium">Lieferende (Stunde)
              <input type="number" name="endHour" required min={1} max={23} step={1} defaultValue={settings.endHour} className={inputClass} />
            </label>
            <label className="text-sm font-medium">Bestell-Cutoff (Europe/Berlin)
              <input type="time" name="cutoffTime" required defaultValue={settings.cutoffTime} className={inputClass} />
            </label>
          </div>
        </section>
        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="text-xl font-semibold">Provision</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <label className="text-sm font-medium">Standardprovision in %
              <input type="number" name="standardCommissionPercent" required min={0} max={100} step="0.01" defaultValue={settings.standardCommissionPercent} className={inputClass} />
            </label>
            <label className="text-sm font-medium">Provisionsuntergrenze in %
              <input type="number" name="minimumCommissionPercent" required min={0} max={100} step="0.01" defaultValue={settings.minimumCommissionPercent} className={inputClass} />
            </label>
            <label className="text-sm font-medium">Treuerabatt je vollem Jahr
              <input type="number" name="loyaltyDiscountPerFullYear" required min={0} max={100} step="0.01" defaultValue={settings.loyaltyDiscountPerFullYear} className={inputClass} />
            </label>
          </div>
        </section>
        {state.error ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{state.error}</p> : null}
        <button type="submit" disabled={pending} className="min-h-11 rounded-full bg-green-800 px-6 py-2 font-semibold text-white hover:bg-green-900 disabled:cursor-wait disabled:bg-stone-400">
          {pending ? "Speichern …" : "Einstellungen speichern"}
        </button>
      </form>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-semibold text-amber-950">Umgebungsvariablen wieder verwenden</h2>
        <p className="mt-2 text-sm leading-6 text-amber-900">Diese Aktion entfernt ausschließlich die zehn Shop-Overrides aus der Datenbank. Danach gelten wieder die Werte aus der Umgebung.</p>
        <form action={resetSettings} className="mt-4">
          <button type="submit" className="min-h-11 rounded-full border border-amber-700 px-5 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-100">Overrides zurücksetzen</button>
        </form>
      </section>
    </div>
  );
}
