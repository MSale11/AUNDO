import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Admin-Übersicht" };
export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [merchants, products, orders] = await Promise.all([
    prisma.merchant.count(),
    prisma.product.count(),
    prisma.order.count(),
  ]);
  const cards = [
    ["/admin/haendler", "Händler", merchants, "Stammdaten, Provisionen und Testphasen pflegen"],
    ["/admin/produkte", "Produkte", products, "Sortiment, Preise und Bilder verwalten"],
    ["/admin/bestellungen", "Bestellungen", orders, "Touren und Kommissionierlisten anzeigen"],
  ] as const;

  return (
    <div>
      <h1 className="text-3xl font-bold">Admin-Übersicht</h1>
      <p className="mt-2 text-stone-600">Zentrale Verwaltung für Sale’s FCE.</p>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {cards.map(([href, label, count, description]) => (
          <Link key={href} href={href} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm hover:border-green-700">
            <p className="text-sm font-semibold uppercase tracking-wide text-green-800">{label}</p>
            <p className="mt-3 text-4xl font-bold">{count}</p>
            <p className="mt-3 text-sm leading-6 text-stone-600">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
