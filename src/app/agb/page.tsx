import type { Metadata } from "next";
import { LegalReviewNotice } from "@/components/legal-review-notice";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Allgemeine Geschäftsbedingungen" };

const sections = [
  ["1. Geltungsbereich und Verkäufer", "Diese Vorlage regelt die Nutzung des regionalen Lieferangebots von Sale’s FCE. Verkäufer im Eigenhandelsmodell ist Sale’s FCE, [VOLLER NAME UND ANSCHRIFT ERGÄNZEN]. Abweichende Vereinbarungen und die Beziehung zu den Händlerpartnern: [PRÜFEN DURCH ANWALT]."],
  ["2. Produkte und Bestellschluss", "Das Sortiment wird von verschiedenen regionalen Händlern bereitgestellt. Verbindliche Informationen zu Preis, Einheit, Verfügbarkeit und Lieferfenster werden vor der Bestellung angezeigt. Der jeweils angezeigte Bestell-Cutoff ist maßgeblich: [TEXTE PRÜFEN DURCH ANWALT]."],
  ["3. Vertragsschluss", "Die Bestellung wird durch den Zahlungsabschluss und die anschließende Bestellbestätigung angenommen. Technische Schritte, Verfügbarkeit und Umgang mit nicht bestätigten Zahlungen: [PRÜFEN DURCH ANWALT]."],
  ["4. Preise und Zahlung", "Alle Preisangaben einschließlich Mindestbestellwert, Liefergebühr und Portofrei-Grenze werden vor dem Kauf angezeigt. Zahlung erfolgt über die angebotenen mollie-Zahlarten. Steuerangaben und zulässige Zahlungsbedingungen: [ANGABEN ERGÄNZEN UND PRÜFEN DURCH ANWALT]."],
  ["5. Lieferung", "Die Lieferung erfolgt gebündelt an den angezeigten Dienstag- oder Freitagsterminen. Adressat, Übergabe, Kühlkettenanforderungen, Verspätungen und Teillieferungen: [ANGABEN ERGÄNZEN UND PRÜFEN DURCH ANWALT]."],
  ["6. Widerruf und Mängel", "Gesetzliche Widerrufs- und Gewährleistungsrechte bleiben unberührt. Belehrung, Muster-Widerrufsformular, Ausnahmen für verderbliche Waren und Meldewege: [VOLLSTÄNDIG PRÜFEN DURCH ANWALT]."],
  ["7. Haftung und Streitbeilegung", "Haftungsregelungen, Verbraucherstreitbeilegung und Schlussbestimmungen: [PRÜFEN DURCH ANWALT]."],
];

export default function AgbPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <PageHeader eyebrow="Rechtliches" title="Allgemeine Geschäftsbedingungen" description="Stand: [DATUM ERGÄNZEN] [PRÜFEN DURCH ANWALT]" />
      <LegalReviewNotice />
      {sections.map(([title, text]) => (
        <section key={title} className="card-shell p-6">
          <h2 className="text-xl font-bold text-brand-950">{title}</h2>
          <p className="mt-3 leading-7 text-muted">{text}</p>
        </section>
      ))}
    </div>
  );
}
