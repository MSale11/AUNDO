import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminMerchantForm } from "@/components/admin-merchant-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Händler bearbeiten" };
export const dynamic = "force-dynamic";

function dateValue(date: Date | null): string {
  return date?.toISOString().slice(0, 10) ?? "";
}

export default async function EditMerchantPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const [{ saved }, merchant] = await Promise.all([
    searchParams,
    prisma.merchant.findUnique({ where: { id } }),
  ]);

  if (!merchant) notFound();

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold">{merchant.name} bearbeiten</h1>
      {saved ? <p role="status" className="mt-5 rounded-xl bg-green-50 p-4 text-green-900">Der Händler wurde gespeichert.</p> : null}
      <AdminMerchantForm merchant={{
        id: merchant.id,
        slug: merchant.slug,
        name: merchant.name,
        story: merchant.story ?? "",
        photoUrl: merchant.photoUrl ?? "",
        email: merchant.email ?? "",
        phone: merchant.phone ?? "",
        street: merchant.street ?? "",
        postalCode: merchant.postalCode ?? "",
        city: merchant.city ?? "",
        isFoundingPartner: merchant.isFoundingPartner,
        isActive: merchant.isActive,
        partnerSince: dateValue(merchant.partnerSince),
        commissionPercent: merchant.commissionPercent.toString(),
        commissionTestStart: dateValue(merchant.commissionTestStart),
      }} />
    </div>
  );
}
