import type { ReactNode } from "react";
import Link from "next/link";
import { requireAdmin } from "@/auth/session";
import { AdminLogoutButton } from "@/components/admin-logout-button";

const navigation = [
  ["/admin", "Übersicht"],
  ["/admin/haendler", "Händler"],
  ["/admin/produkte", "Produkte"],
  ["/admin/bestellungen", "Bestellungen"],
  ["/admin/abrechnung", "Abrechnung"],
  ["/admin/einstellungen", "Einstellungen"],
] as const;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <header className="rounded-2xl bg-green-950 p-5 text-white">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-green-200">Sale’s FCE · intern</p>
            <p className="mt-1 font-semibold">{session.user.name}</p>
          </div>
          <AdminLogoutButton />
        </div>
        <nav aria-label="Admin-Navigation" className="mt-5 flex flex-wrap gap-2">
          {navigation.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full bg-green-900 px-4 py-2 text-sm font-medium hover:bg-green-800">
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <div className="mt-7">{children}</div>
    </div>
  );
}
