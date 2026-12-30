import type { Metadata } from "next";
import { LegalReviewNotice } from "@/components/legal-review-notice";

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
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <LegalReviewNotice />
      <header><h1 className="text-4xl font-bold">Allgemeine Geschäftsbedingungen</h1><p className="mt-2 text-stone-600">Stand: [DATUM ERGÄNZEN] [PRÜFEN DURCH ANWALT]</p></header>
      {sections.map(([title, text]) => (
        <section key={title} className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="mt-3 leading-7 text-stone-700">{text}</p>
        </section>
      ))}
    </div>
  );
}
