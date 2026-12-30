import type { Metadata } from "next";
import Link from "next/link";
import { OrderStatus } from "@prisma/client";
import { formatAdminDate, formatAdminDateTime, formatAdminTime } from "@/admin/format";
import { pickingOrderStatuses } from "@/admin/picking";
import { formatMoney } from "@/commerce/money";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Bestellungen" };
export const dynamic = "force-dynamic";

const statusLabels: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Zahlung offen",
  PAID: "Bezahlt",
  ACCEPTED: "Angenommen",
  PAYMENT_FAILED: "Zahlung fehlgeschlagen",
  CANCELLED: "Storniert",
  REFUNDED: "Erstattet",
};

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { tourday: true, items: { include: { merchant: true } } },
    orderBy: { createdAt: "desc" },
  });
  const groups = new Map<string, { tourday: (typeof orders)[number]["tourday"]; orders: typeof orders }>();

  for (const order of orders) {
    const group = groups.get(order.tourdayId) ?? { tourday: order.tourday, orders: [] };
    group.orders.push(order);
    groups.set(order.tourdayId, group);
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">Bestellungen</h1>
      <p className="mt-2 text-stone-600">Bestellstatus nach Tourtag; Kommissionierlisten enthalten nur bezahlte und angenommene Bestellungen.</p>
      {groups.size === 0 ? <p className="mt-6 rounded-2xl border border-stone-200 bg-white p-6">Es sind noch keine Bestellungen vorhanden.</p> : null}
      <div className="mt-6 space-y-8">
        {[...groups.values()].map((group) => {
          const merchants = new Map<string, { id: string; name: string }>();
          for (const order of group.orders) {
            if (!pickingOrderStatuses.includes(order.status)) continue;
            for (const item of order.items) {
              merchants.set(item.merchant.id, { id: item.merchant.id, name: item.merchant.name });
            }
          }

          return (
            <section key={group.tourday.id} className="rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="text-2xl font-semibold">{formatAdminDate(group.tourday.deliveryDate)}</h2>
              <p className="mt-1 text-sm text-stone-600">Lieferung {formatAdminTime(group.tourday.deliveryStart)}–{formatAdminTime(group.tourday.deliveryEnd)} Uhr · {group.orders.length} Bestellungen</p>
              {merchants.size > 0 ? (
                <div className="mt-4 rounded-xl bg-green-50 p-4">
                  <h3 className="font-semibold text-green-950">Kommissionierung</h3>
                  <ul className="mt-2 flex flex-wrap gap-3">
                    {[...merchants.values()].map((merchant) => (
                      <li key={merchant.id} className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-medium">{merchant.name}:</span>
                        <Link href={`/admin/bestellungen/${group.tourday.id}/${merchant.id}`} className="font-semibold text-green-900 underline">Druckliste</Link>
                        <Link href={`/admin/bestellungen/${group.tourday.id}/${merchant.id}/csv`} className="font-semibold text-green-900 underline">CSV</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[52rem] text-left text-sm">
                  <thead className="bg-stone-100"><tr><th className="p-3">Bestellung</th><th className="p-3">Erstellt</th><th className="p-3">Kunde</th><th className="p-3">Zahlart</th><th className="p-3">Status</th><th className="p-3">Summe</th></tr></thead>
                  <tbody className="divide-y divide-stone-200">
                    {group.orders.map((order) => (
                      <tr key={order.id}>
                        <td className="p-3 font-semibold">{order.orderNumber}<span className="mt-1 block text-xs font-normal text-stone-500">{order.items.length} Positionen</span></td>
                        <td className="p-3">{formatAdminDateTime(order.createdAt)}</td>
                        <td className="p-3">{order.customerName}<span className="mt-1 block text-xs text-stone-500">{order.email}</span></td>
                        <td className="p-3">{order.paymentMethod ?? "—"}</td>
                        <td className="p-3">{statusLabels[order.status]}</td>
                        <td className="p-3 font-semibold">{formatMoney(order.totalCents, order.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
