import type { Metadata } from "next";
import { LegalReviewNotice } from "@/components/legal-review-notice";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Impressum" };

export default function ImpressumPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <PageHeader eyebrow="Rechtliches" title="Impressum" description="Angaben gemäß § 5 DDG [PRÜFEN DURCH ANWALT]" />
      <LegalReviewNotice />
      <section className="card-shell p-6">
        <h2 className="text-xl font-bold text-brand-950">Anbieter</h2>
        <p className="mt-3 leading-7 text-muted">
          Sale’s FCE – Future Circular Economy<br />
          Inhaber: [VOLLER NAME ERGÄNZEN]<br />
          [STRASSE UND HAUSNUMMER ERGÄNZEN]<br />
          [PLZ] Perlesreut<br />
          Deutschland
        </p>
      </section>
      <section className="card-shell p-6">
        <h2 className="text-xl font-bold text-brand-950">Kontakt</h2>
        <p className="mt-3 leading-7 text-muted">
          Telefon: [TELEFONNUMMER ERGÄNZEN]<br />
          E-Mail: [IMPRESSUMS-EMAIL ERGÄNZEN]
        </p>
      </section>
      <section className="card-shell p-6">
        <h2 className="text-xl font-bold text-brand-950">Registrier- und Steuerangaben</h2>
        <p className="mt-3 leading-7 text-muted">
          Registernummer und Registergericht: [ANGABEN ERGÄNZEN ODER ENTFERNEN]<br />
          Umsatzsteuer-Identifikationsnummer: [ANGABEN ERGÄNZEN ODER ENTFERNEN]<br />
          Berufsrechtliche Angaben: [PRÜFEN DURCH ANWALT]
        </p>
      </section>
      <section className="card-shell p-6">
        <h2 className="text-xl font-bold text-brand-950">Verantwortlich für den Inhalt</h2>
        <p className="mt-3 leading-7 text-muted">[NAME UND ANSCHRIFT DES VERANTWORTLICHEN ERGÄNZEN] [PRÜFEN DURCH ANWALT]</p>
      </section>
      <section className="card-shell p-6">
        <h2 className="text-xl font-bold text-brand-950">Verbraucherstreitbeilegung</h2>
        <p className="mt-3 leading-7 text-muted">Informationen zur Teilnahme an einem Streitbeilegungsverfahren: [ANGABEN ERGÄNZEN UND PRÜFEN DURCH ANWALT]</p>
      </section>
    </div>
  );
}
