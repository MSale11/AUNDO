import type { Metadata } from "next";
import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";

export const metadata: Metadata = {
  title: "Newsletter",
  description: "Newsletter-Anmeldung mit Double-Opt-in.",
};

export default function NewsletterPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <section className="rounded-2xl border border-stone-200 bg-white p-7">
        <p className="text-sm font-semibold uppercase tracking-wide text-green-800">Regionale Neuigkeiten</p>
        <h1 className="mt-2 text-4xl font-bold">Newsletter</h1>
        <p className="mt-4 leading-7 text-stone-700">Nach der Anmeldung erhältst du eine E-Mail mit einem 24 Stunden gültigen Bestätigungslink. Erst nach dieser Bestätigung wird deine Adresse als bestätigt gespeichert.</p>
        <NewsletterForm />
        <p className="mt-5 text-sm leading-6 text-stone-600">Hinweise zur Verarbeitung stehen in der <Link href="/datenschutz" className="font-semibold text-green-900 underline">Datenschutzerklärung</Link> [PRÜFEN DURCH ANWALT].</p>
      </section>
    </div>
  );
}
