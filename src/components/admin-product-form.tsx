"use client";

import { useActionState } from "react";
import { saveProduct, type AdminActionState } from "@/admin/actions";

export type ProductFormValues = {
  id: string;
  merchantId: string;
  categoryId: string;
  slug: string;
  name: string;
  description: string;
  priceCents: string;
  unit: string;
  imageUrl: string;
  isActive: boolean;
};

type Option = { id: string; name: string };

const initialState: AdminActionState = { error: null };
const inputClass = "mt-1 min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700";

export function AdminProductForm({
  product,
  merchants,
  categories,
}: {
  product?: ProductFormValues;
  merchants: Option[];
  categories: Option[];
}) {
  const [state, formAction, pending] = useActionState(saveProduct, initialState);

  return (
    <form action={formAction} className="mt-6 rounded-2xl border border-stone-200 bg-white p-6">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <input type="hidden" name="imageUrl" value={product?.imageUrl ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Händler
          <select name="merchantId" aria-label="Händler" required defaultValue={product?.merchantId ?? merchants[0]?.id ?? ""} className={inputClass}>
            <option value="" disabled>Händler auswählen</option>
            {merchants.map((merchant) => <option key={merchant.id} value={merchant.id}>{merchant.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">Kategorie
          <select name="categoryId" aria-label="Kategorie" defaultValue={product?.categoryId ?? ""} className={inputClass}>
            <option value="">Keine Kategorie</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">Produktname
          <input name="name" required maxLength={120} defaultValue={product?.name} className={inputClass} />
        </label>
        <label className="text-sm font-medium">Slug
          <input name="slug" required maxLength={80} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={product?.slug} className={inputClass} />
        </label>
        <label className="text-sm font-medium sm:col-span-2">Beschreibung
          <textarea name="description" rows={5} maxLength={5000} defaultValue={product?.description} className={inputClass} />
        </label>
        <label className="text-sm font-medium">Preis in Cent
          <input type="number" name="priceCents" required min={0} max={10000000} step={1} defaultValue={product?.priceCents} className={inputClass} />
        </label>
        <label className="text-sm font-medium">Einheit
          <input name="unit" required maxLength={40} defaultValue={product?.unit ?? "Stück"} className={inputClass} />
        </label>
        <label className="text-sm font-medium sm:col-span-2">Neues Produktbild (JPEG, PNG oder WebP, maximal 5 MiB)
          <input type="file" name="image" accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full rounded-xl border border-stone-300 bg-white p-3 text-sm" />
        </label>
      </div>
      {product?.imageUrl ? <p className="mt-3 text-sm text-stone-600">Aktuelles Bild: {product.imageUrl}. Ohne neue Auswahl bleibt es unverändert.</p> : null}
      <label className="mt-5 flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="h-5 w-5 accent-green-800" />
        Im Shop aktiv
      </label>
      {state.error ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{state.error}</p> : null}
      <button type="submit" disabled={pending || merchants.length === 0} className="mt-6 min-h-11 rounded-full bg-green-800 px-6 py-2 font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-stone-400">
        {pending ? "Speichern …" : "Produkt speichern"}
      </button>
    </form>
  );
}
