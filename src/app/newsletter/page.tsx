import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { NewsletterForm } from "@/components/newsletter-form";

export const metadata: Metadata = {
  title: "Newsletter",
  description: "Newsletter-Anmeldung mit Double-Opt-in.",
};

export default function NewsletterPage() {
  return (
    <div className="container-shell py-12">
      <PageHeader
        eyebrow="Regionale Neuigkeiten"
        title="Newsletter"
        description="Neue Händler, Saisonprodukte und Tour-Informationen aus Freyung-Grafenau."
      />
      <section className="card-shell max-w-2xl p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-brand-950">Bleib in deiner Region informiert</h2>
        <p className="mt-4 leading-7 text-muted">Nach der Anmeldung erhältst du eine E-Mail mit einem 24 Stunden gültigen Bestätigungslink. Erst nach dieser Bestätigung wird deine Adresse als bestätigt gespeichert.</p>
        <NewsletterForm />
        <p className="mt-5 text-sm leading-6 text-muted">Hinweise zur Verarbeitung stehen in der <Link href="/datenschutz" className="text-link">Datenschutzerklärung</Link> [PRÜFEN DURCH ANWALT].</p>
      </section>
    </div>
  );
}
