"use client";

import { useActionState } from "react";
import { saveMerchant, type AdminActionState } from "@/admin/actions";

export type MerchantFormValues = {
  id: string;
  slug: string;
  name: string;
  story: string;
  photoUrl: string;
  email: string;
  phone: string;
  street: string;
  postalCode: string;
  city: string;
  isFoundingPartner: boolean;
  isActive: boolean;
  partnerSince: string;
  commissionPercent: string;
  commissionTestStart: string;
};

const initialState: AdminActionState = { error: null };
const inputClass = "mt-1 min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700";

export function AdminMerchantForm({
  merchant,
  defaultCommissionPercent = "15",
}: {
  merchant?: MerchantFormValues;
  defaultCommissionPercent?: string;
}) {
  const [state, formAction, pending] = useActionState(saveMerchant, initialState);

  return (
    <form action={formAction} className="mt-6 space-y-6">
      {merchant ? <input type="hidden" name="id" value={merchant.id} /> : null}
      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold">Stammdaten</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Name
            <input name="name" required maxLength={120} defaultValue={merchant?.name} className={inputClass} />
          </label>
          <label className="text-sm font-medium">Slug
            <input name="slug" required maxLength={80} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={merchant?.slug} className={inputClass} />
          </label>
          <label className="text-sm font-medium sm:col-span-2">Story
            <textarea name="story" rows={5} maxLength={5000} defaultValue={merchant?.story} className={inputClass} />
          </label>
          <label className="text-sm font-medium sm:col-span-2">Foto-Pfad
            <input name="photoUrl" maxLength={500} defaultValue={merchant?.photoUrl} placeholder="/images/haendler.jpg" className={inputClass} />
          </label>
          <label className="text-sm font-medium">E-Mail-Adresse
            <input type="email" name="email" maxLength={254} defaultValue={merchant?.email} className={inputClass} />
          </label>
          <label className="text-sm font-medium">Telefon
            <input name="phone" maxLength={40} defaultValue={merchant?.phone} className={inputClass} />
          </label>
          <label className="text-sm font-medium sm:col-span-2">Straße und Hausnummer
            <input name="street" maxLength={160} defaultValue={merchant?.street} className={inputClass} />
          </label>
          <label className="text-sm font-medium">Postleitzahl
            <input name="postalCode" inputMode="numeric" pattern="[0-9]{5}" maxLength={5} defaultValue={merchant?.postalCode} className={inputClass} />
          </label>
          <label className="text-sm font-medium">Ort
            <input name="city" maxLength={100} defaultValue={merchant?.city} className={inputClass} />
          </label>
        </div>
      </section>
      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold">Partnerschaft und Provision</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-medium">Partner seit
            <input type="date" name="partnerSince" required defaultValue={merchant?.partnerSince} className={inputClass} />
          </label>
          <label className="text-sm font-medium">Provisionssatz in %
            <input type="number" name="commissionPercent" required min={0} max={100} step="0.01" defaultValue={merchant?.commissionPercent ?? defaultCommissionPercent} className={inputClass} />
          </label>
          <label className="text-sm font-medium">Start der 0-%-Testphase
            <input type="date" name="commissionTestStart" defaultValue={merchant?.commissionTestStart} className={inputClass} />
          </label>
        </div>
        <div className="mt-5 flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isFoundingPartner" defaultChecked={merchant?.isFoundingPartner ?? false} className="h-5 w-5 accent-green-800" />
            Gründungspartner
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isActive" defaultChecked={merchant?.isActive ?? true} className="h-5 w-5 accent-green-800" />
            Im Shop aktiv
          </label>
        </div>
      </section>
      {state.error ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{state.error}</p> : null}
      <button type="submit" disabled={pending} className="min-h-11 rounded-full bg-green-800 px-6 py-2 font-semibold text-white hover:bg-green-900 disabled:cursor-wait disabled:bg-stone-400">
        {pending ? "Speichern …" : "Händler speichern"}
      </button>
    </form>
  );
}
