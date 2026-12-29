import type { Metadata } from "next";
import { AdminMerchantForm } from "@/components/admin-merchant-form";

export const metadata: Metadata = { title: "Händler anlegen" };

export default function NewMerchantPage() {
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold">Händler anlegen</h1>
      <AdminMerchantForm />
    </div>
  );
}
