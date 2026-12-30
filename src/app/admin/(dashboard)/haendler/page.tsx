import type { Metadata } from "next";
import Link from "next/link";
import { setMerchantActive } from "@/admin/actions";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Händler verwalten" };
export const dynamic = "force-dynamic";

export default async function AdminMerchantsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, merchants] = await Promise.all([
    searchParams,
    prisma.merchant.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Händler</h1>
          <p className="mt-2 text-stone-600">Stammdaten und Provisionsbedingungen verwalten.</p>
        </div>
        <Link href="/admin/haendler/neu" className="inline-flex min-h-11 items-center justify-center rounded-full bg-green-800 px-5 py-2 font-semibold text-white hover:bg-green-900">Händler anlegen</Link>
      </div>
      {saved ? <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-green-900">Der Händler wurde gespeichert.</p> : null}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead className="bg-stone-100 text-stone-700">
            <tr><th className="p-4">Name</th><th className="p-4">Slug</th><th className="p-4">Provision</th><th className="p-4">Status</th><th className="p-4">Aktionen</th></tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {merchants.map((merchant) => (
              <tr key={merchant.id}>
                <td className="p-4 font-semibold">{merchant.name}{merchant.isFoundingPartner ? <span className="ml-2 rounded-full bg-green-100 px-2 py-1 text-xs text-green-900">Gründungspartner</span> : null}</td>
                <td className="p-4">{merchant.slug}</td>
                <td className="p-4">{merchant.commissionPercent.toString()} %</td>
                <td className="p-4">{merchant.isActive ? "Aktiv" : "Inaktiv"}</td>
                <td className="p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link href={`/admin/haendler/${merchant.id}`} className="font-semibold text-green-900 underline">Bearbeiten</Link>
                    <form action={setMerchantActive.bind(null, merchant.id, !merchant.isActive)}>
                      <button type="submit" className="min-h-11 text-red-800 underline">{merchant.isActive ? "Deaktivieren" : "Aktivieren"}</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
