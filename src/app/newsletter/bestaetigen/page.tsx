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
    <div className="mx-auto max-w-2xl px-4 py-12">
      <section className="rounded-2xl border border-stone-200 bg-white p-7">
        <h1 className="text-3xl font-bold">{confirmed ? "Newsletter-Anmeldung bestätigt" : "Bestätigungslink ungültig"}</h1>
        <p className="mt-4 leading-7 text-stone-700">
          {confirmed
            ? "Deine Newsletter-Anmeldung ist jetzt bestätigt. Der verwendete Link wurde invalidiert."
            : "Der Link ist ungültig, bereits verwendet oder abgelaufen. Du kannst eine neue Bestätigungs-E-Mail anfordern."}
        </p>
        <Link href="/newsletter" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-green-800 px-5 py-2 font-semibold text-white hover:bg-green-900">
          Zur Newsletter-Anmeldung
        </Link>
      </section>
    </div>
  );
}
