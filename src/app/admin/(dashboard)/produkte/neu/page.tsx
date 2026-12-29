import type { Metadata } from "next";
import Link from "next/link";
import { AdminProductForm } from "@/components/admin-product-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Produkt anlegen" };
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const [merchants, categories] = await Promise.all([
    prisma.merchant.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold">Produkt anlegen</h1>
      {merchants.length === 0 ? <p role="alert" className="mt-5 rounded-xl bg-amber-50 p-4 text-amber-900">Lege zuerst einen <Link href="/admin/haendler/neu" className="font-semibold underline">Händler</Link> an.</p> : null}
      <AdminProductForm merchants={merchants} categories={categories} />
    </div>
  );
}
