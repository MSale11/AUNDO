import type { Metadata } from "next";
import { AdminMerchantForm } from "@/components/admin-merchant-form";
import { getRuntimeConfig } from "@/config/runtime";

export const metadata: Metadata = { title: "Händler anlegen" };
export const dynamic = "force-dynamic";

export default async function NewMerchantPage() {
  const { shop } = await getRuntimeConfig();

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold">Händler anlegen</h1>
      <AdminMerchantForm defaultCommissionPercent={String(shop.standardCommissionPercent)} />
    </div>
  );
}
