import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminProductForm } from "@/components/admin-product-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Produkt bearbeiten" };
export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const [{ saved }, product, merchants, categories] = await Promise.all([
    searchParams,
    prisma.product.findUnique({ where: { id } }),
    prisma.merchant.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!product) notFound();

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold">{product.name} bearbeiten</h1>
      {saved ? <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-green-900">Das Produkt wurde gespeichert.</p> : null}
      <AdminProductForm
        merchants={merchants}
        categories={categories}
        product={{
          id: product.id,
          merchantId: product.merchantId,
          categoryId: product.categoryId ?? "",
          slug: product.slug,
          name: product.name,
          description: product.description ?? "",
          priceCents: String(product.priceCents),
          unit: product.unit,
          imageUrl: product.imageUrl ?? "",
          isActive: product.isActive,
        }}
      />
    </div>
  );
}
