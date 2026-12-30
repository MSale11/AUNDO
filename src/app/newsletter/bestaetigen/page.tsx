import type { Metadata } from "next";
import Link from "next/link";
import { confirmNewsletterSubscription } from "@/newsletter/service";

export const metadata: Metadata = { title: "Newsletter-Bestätigung" };
export const dynamic = "force-dynamic";

export default async function NewsletterConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token: value } = await searchParams;
  const token = Array.isArray(value) ? value[0] : value;
  const result = await confirmNewsletterSubscription(token ?? "");
  const confirmed = result === "confirmed";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <section className="card-shell p-7 text-center sm:p-9">
        <div className={`mx-auto grid h-20 w-20 place-items-center rounded-full text-3xl font-extrabold ${confirmed ? "bg-brand-100 text-brand-800" : "bg-honey-soft text-amber-900"}`} aria-hidden="true">
          {confirmed ? "✓" : "!"}
        </div>
        <h1 className="mt-6 text-3xl font-extrabold text-brand-950">{confirmed ? "Newsletter-Anmeldung bestätigt" : "Bestätigungslink ungültig"}</h1>
        <p className="mt-4 leading-7 text-muted">
          {confirmed
            ? "Deine Newsletter-Anmeldung ist jetzt bestätigt. Der verwendete Link wurde invalidiert."
            : "Der Link ist ungültig, bereits verwendet oder abgelaufen. Du kannst eine neue Bestätigungs-E-Mail anfordern."}
        </p>
        <Link href="/newsletter" className="button-primary mt-6">
          Zur Newsletter-Anmeldung
        </Link>
      </section>
    </div>
  );
}
