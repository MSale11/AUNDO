import type { Metadata } from "next";
import { LegalReviewNotice } from "@/components/legal-review-notice";

export const metadata: Metadata = { title: "Datenschutzerklärung" };

const sections = [
  {
    title: "1. Verantwortlicher",
    text: "Verantwortlich für die Datenverarbeitung ist Sale’s FCE, [VOLLER NAME UND ANSCHRIFT ERGÄNZEN]. Kontakt: [DATENSCHUTZ-KONTAKT ERGÄNZEN]. Ein Datenschutzbeauftragter ist benannt, sofern gesetzlich erforderlich: [PRÜFEN DURCH ANWALT].",
  },
  {
    title: "2. Hosting und Server-Logdateien",
    text: "Die Anwendung soll auf einem Server von Hetzner in Deutschland betrieben werden. Beim Aufruf können technisch notwendige Verbindungsdaten wie IP-Adresse, Zeitpunkt, aufgerufene Seite, Browsertyp und Statuscode verarbeitet werden. Rechtsgrundlagen, konkrete Logdaten und Speicherdauer: [ANGABEN ERGÄNZEN UND PRÜFEN DURCH ANWALT].",
  },
  {
    title: "3. Bestellung und Kundenkonto",
    text: "Zur Abwicklung von Bestellungen verarbeiten wir die im Checkout eingegebenen Kontakt-, Liefer- und Bestelldaten sowie Zahlungsstatus und Händlerzuordnung. Die Plattform tritt im Eigenhandelsmodell als Verkäufer auf. Rechtsgrundlagen, Speicherdauer und Empfänger: [ANGABEN ERGÄNZEN UND PRÜFEN DURCH ANWALT].",
  },
  {
    title: "4. Zahlungsverkehr",
    text: "Zahlungen werden über mollie abgewickelt. Dabei können Zahlungsart, Betrag, Bestellreferenz und für die jeweilige Zahlart erforderliche Kundendaten an mollie übermittelt werden. Details zu Kreditkarte und Klarna sowie zu Auftragsverarbeitung und Speicherfristen: [ANGABEN ERGÄNZEN UND PRÜFEN DURCH ANWALT].",
  },
  {
    title: "5. E-Mail-Versand",
    text: "Transaktions- und Newsletter-E-Mails sollen über mailbox.org versendet werden. Dabei werden E-Mail-Adresse, Nachrichteninhalt und technische Versanddaten verarbeitet. Einzelheiten und Rechtsgrundlagen: [ANGABEN ERGÄNZEN UND PRÜFEN DURCH ANWALT].",
  },
  {
    title: "6. Cookies, localStorage und Consent",
    text: "Der Warenkorb und die Consent-Entscheidung werden lokal im Browser gespeichert. Die Admin-Anmeldung verwendet eine technisch notwendige Session. Optionale Cookies oder Analyse-Werkzeuge werden vor einer ausdrücklichen Auswahl nicht geladen; derzeit sind keine Analyse-Werkzeuge eingebaut. Die genaue Darstellung und Rechtsgrundlage je Speicherart: [PRÜFEN DURCH ANWALT].",
  },
  {
    title: "7. Newsletter",
    text: "Newsletter-Adressen werden erst nach einer Double-Opt-in-Bestätigung aktiv. Bis dahin werden Adresse und Bestätigungsstatus als ausstehend gespeichert. Der Bestätigungslink enthält ein Token; gespeichert wird nur dessen Hash. Speicherdauer, Protokollierung und Abmeldemöglichkeit: [ANGABEN ERGÄNZEN UND PRÜFEN DURCH ANWALT].",
  },
  {
    title: "8. Betroffenenrechte",
    text: "Im Rahmen der gesetzlichen Voraussetzungen bestehen Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerspruch und Beschwerde bei einer Aufsichtsbehörde. Konkrete Kontaktwege und Prüffristen: [ANGABEN ERGÄNZEN UND PRÜFEN DURCH ANWALT].",
  },
  {
    title: "9. Speicherdauer und Sicherung",
    text: "Aufbewahrungsfristen für Bestellungen, Rechnungen, Newsletter-Daten, Logdateien und Backups: [RECHTS- UND STEUERFRISTEN PRÜFEN DURCH ANWALT]. Technische und organisatorische Maßnahmen sowie Backup-Aufbewahrung sind in der Betriebsdokumentation zu ergänzen.",
  },
];

export default function DatenschutzPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <LegalReviewNotice />
      <header><h1 className="hyphens-auto break-words text-4xl font-bold">Datenschutzerklärung</h1><p className="mt-2 text-stone-600">Stand: [DATUM ERGÄNZEN] [PRÜFEN DURCH ANWALT]</p></header>
      {sections.map((section) => (
        <section key={section.title} className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="text-xl font-semibold">{section.title}</h2>
          <p className="mt-3 leading-7 text-stone-700">{section.text}</p>
        </section>
      ))}
    </div>
  );
}
