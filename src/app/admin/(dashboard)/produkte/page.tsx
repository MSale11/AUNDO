import type { Metadata } from "next";
import Link from "next/link";
import { setProductActive } from "@/admin/actions";
import { formatMoney } from "@/commerce/money";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Produkte verwalten" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, products] = await Promise.all([
    searchParams,
    prisma.product.findMany({
      include: { merchant: true, category: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-3xl font-bold">Produkte</h1><p className="mt-2 text-stone-600">Sortiment, Preise und lokale Bilder verwalten.</p></div>
        <Link href="/admin/produkte/neu" className="inline-flex min-h-11 items-center justify-center rounded-full bg-green-800 px-5 py-2 font-semibold text-white hover:bg-green-900">Produkt anlegen</Link>
      </div>
      {saved ? <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-green-900">Das Produkt wurde gespeichert.</p> : null}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table className="w-full min-w-[58rem] text-left text-sm">
          <thead className="bg-stone-100 text-stone-700"><tr><th className="p-4">Produkt</th><th className="p-4">Händler</th><th className="p-4">Kategorie</th><th className="p-4">Preis</th><th className="p-4">Status</th><th className="p-4">Aktionen</th></tr></thead>
          <tbody className="divide-y divide-stone-200">
            {products.map((product) => (
              <tr key={product.id}>
                <td className="p-4 font-semibold">{product.name}<span className="mt-1 block text-xs font-normal text-stone-500">{product.slug}</span></td>
                <td className="p-4">{product.merchant.name}</td>
                <td className="p-4">{product.category?.name ?? "—"}</td>
                <td className="p-4">{formatMoney(product.priceCents)} / {product.unit}</td>
                <td className="p-4">{product.isActive ? "Aktiv" : "Inaktiv"}</td>
                <td className="p-4"><div className="flex flex-wrap items-center gap-3"><Link href={`/admin/produkte/${product.id}`} className="font-semibold text-green-900 underline">Bearbeiten</Link><form action={setProductActive.bind(null, product.id, !product.isActive)}><button type="submit" className="min-h-11 text-red-800 underline">{product.isActive ? "Deaktivieren" : "Aktivieren"}</button></form></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
