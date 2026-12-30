import type { Metadata } from "next";
import { LegalReviewNotice } from "@/components/legal-review-notice";

export const metadata: Metadata = { title: "Impressum" };

export default function ImpressumPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <LegalReviewNotice />
      <header>
        <h1 className="text-4xl font-bold">Impressum</h1>
        <p className="mt-2 text-stone-600">Angaben gemäß § 5 DDG [PRÜFEN DURCH ANWALT]</p>
      </header>
      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold">Anbieter</h2>
        <p className="mt-3 leading-7">
          Sale’s FCE – Future Circular Economy<br />
          Inhaber: [VOLLER NAME ERGÄNZEN]<br />
          [STRASSE UND HAUSNUMMER ERGÄNZEN]<br />
          [PLZ] Perlesreut<br />
          Deutschland
        </p>
      </section>
      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold">Kontakt</h2>
        <p className="mt-3 leading-7">
          Telefon: [TELEFONNUMMER ERGÄNZEN]<br />
          E-Mail: [IMPRESSUMS-EMAIL ERGÄNZEN]
        </p>
      </section>
      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold">Registrier- und Steuerangaben</h2>
        <p className="mt-3 leading-7">
          Registernummer und Registergericht: [ANGABEN ERGÄNZEN ODER ENTFERNEN]<br />
          Umsatzsteuer-Identifikationsnummer: [ANGABEN ERGÄNZEN ODER ENTFERNEN]<br />
          Berufsrechtliche Angaben: [PRÜFEN DURCH ANWALT]
        </p>
      </section>
      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold">Verantwortlich für den Inhalt</h2>
        <p className="mt-3 leading-7">[NAME UND ANSCHRIFT DES VERANTWORTLICHEN ERGÄNZEN] [PRÜFEN DURCH ANWALT]</p>
      </section>
      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold">Verbraucherstreitbeilegung</h2>
        <p className="mt-3 leading-7">Informationen zur Teilnahme an einem Streitbeilegungsverfahren: [ANGABEN ERGÄNZEN UND PRÜFEN DURCH ANWALT]</p>
      </section>
    </div>
  );
}
