import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/auth/session";
import { AdminLoginForm } from "@/components/admin-login-form";

export const metadata: Metadata = { title: "Admin-Anmeldung" };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const session = await getAdminSession();
  const { reason } = await searchParams;

  if (session) {
    redirect("/admin");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <section className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-green-800">Interner Bereich</p>
        <h1 className="mt-2 text-3xl font-bold">Admin-Anmeldung</h1>
        {reason === "access" ? (
          <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            Bitte melde dich mit einem freigeschalteten Administratorkonto an.
          </p>
        ) : null}
        <AdminLoginForm />
      </section>
    </div>
  );
}
