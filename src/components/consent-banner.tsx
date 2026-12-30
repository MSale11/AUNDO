"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  consentStorageKey,
  parseConsentRecord,
  type ConsentChoice,
  type ConsentRecord,
} from "@/consent/consent";

export function ConsentBanner() {
  const [hydrated, setHydrated] = useState(false);
  const [consent, setConsent] = useState<ConsentRecord | null>(null);

  useEffect(() => {
    setConsent(parseConsentRecord(window.localStorage.getItem(consentStorageKey)));
    setHydrated(true);
  }, []);

  function choose(choice: ConsentChoice) {
    const record: ConsentRecord = {
      version: 1,
      choice,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(consentStorageKey, JSON.stringify(record));
    setConsent(record);
  }

  if (hydrated && consent) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-brand-950/80 p-4 backdrop-blur-sm" data-testid="consent-banner">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="consent-title"
        aria-describedby="consent-description"
        className="mx-auto my-[8vh] max-w-lg rounded-[1.75rem] border border-line bg-white p-6 shadow-soft sm:p-8"
      >
        <p className="text-xs font-extrabold uppercase tracking-[0.11em] text-brand-800">Deine Auswahl</p>
        <h2 id="consent-title" className="mt-2 text-2xl font-extrabold text-brand-950">Cookies und externe Dienste</h2>
        <div id="consent-description" className="mt-4 space-y-3 text-sm leading-6 text-muted">
          <p>Wir laden vor deiner Auswahl keine optionalen Cookies, Analyse-Werkzeuge oder externen Dienste. Technisch notwendige Speicherung für Warenkorb, Admin-Anmeldung und diese Auswahl bleibt erforderlich.</p>
          <p>Wähle „Nur notwendige“ oder „Alle akzeptieren“. Deine Entscheidung wird lokal in diesem Browser gespeichert.</p>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => choose("necessary")} className="button-secondary">
            Nur notwendige
          </button>
          <button type="button" onClick={() => choose("all")} className="button-primary">
            Alle akzeptieren
          </button>
        </div>
        <p className="mt-5 text-sm text-muted">
          <Link href="/datenschutz" className="text-link">Datenschutz</Link>
          {" · "}
          <Link href="/impressum" className="text-link">Impressum</Link>
        </p>
      </section>
    </div>
  );
}
