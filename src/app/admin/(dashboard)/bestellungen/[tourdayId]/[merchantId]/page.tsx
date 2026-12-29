import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatAdminDate } from "@/admin/format";
import { formatMoney } from "@/commerce/money";
import { PrintButton } from "@/components/print-button";
import { getPickingList } from "@/server/picking";

export const metadata: Metadata = { title: "Kommissionierliste" };
export const dynamic = "force-dynamic";

export default async function PickingListPage({
  params,
}: {
  params: Promise<{ tourdayId: string; merchantId: string }>;
}) {
  const { tourdayId, merchantId } = await params;
  const list = await getPickingList(tourdayId, merchantId);

  if (!list) notFound();

  return (
    <article className="mx-auto max-w-5xl rounded-2xl border border-stone-200 bg-white p-7">
      <div className="print-hidden flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/bestellungen" className="font-semibold text-green-900 underline">Zurück zu den Bestellungen</Link>
        <div className="flex gap-3"><Link href={`/admin/bestellungen/${tourdayId}/${merchantId}/csv`} className="inline-flex min-h-11 items-center rounded-full border border-green-800 px-5 py-2 font-semibold text-green-900">CSV laden</Link><PrintButton /></div>
      </div>
      <div className="mt-6 border-b border-stone-300 pb-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-green-800">Sale’s FCE · Kommissionierung</p>
        <h1 className="mt-2 text-3xl font-bold">{list.merchantName}</h1>
        <p className="mt-2 text-lg">{formatAdminDate(list.tourDate)}</p>
      </div>
      <section className="mt-6">
        <h2 className="text-xl font-semibold">Gesamte Artikel</h2>
        {list.items.length === 0 ? <p className="mt-4">Keine bestätigten Bestellungen für diesen Händler und Tourtag.</p> : (
          <table className="mt-4 w-full text-left text-sm">
            <thead className="bg-stone-100"><tr><th className="p-3">Produkt</th><th className="p-3">Menge</th><th className="p-3">Einheit</th><th className="p-3">Warenwert</th></tr></thead>
            <tbody className="divide-y divide-stone-200">{list.items.map((item) => <tr key={item.key}><td className="p-3 font-semibold">{item.productName}</td><td className="p-3">{item.quantity}</td><td className="p-3">{item.unit}</td><td className="p-3">{formatMoney(item.totalCents)}</td></tr>)}</tbody>
            <tfoot><tr className="border-t-2 border-stone-400 font-bold"><td className="p-3">Gesamt</td><td className="p-3">{list.totalQuantity}</td><td className="p-3" />
              <td className="p-3">{formatMoney(list.totalCents)}</td></tr></tfoot>
          </table>
        )}
      </section>
      {list.orders.map((order) => (
        <section key={order.orderNumber} className="mt-7 break-inside-avoid border-t border-stone-300 pt-5">
          <h2 className="text-lg font-semibold">{order.orderNumber} · {order.customerName}</h2>
          <ul className="mt-3 space-y-2 text-sm">{order.items.map((item, index) => <li key={`${item.productId ?? item.productName}-${index}`} className="flex justify-between gap-4"><span>{item.quantity} × {item.productName}</span><span>{item.unit}</span></li>)}</ul>
        </section>
      ))}
    </article>
  );
}
