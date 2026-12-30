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
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-stone-950/80 p-4" data-testid="consent-banner">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="consent-title"
        aria-describedby="consent-description"
        className="mx-auto my-[8vh] max-w-2xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <p className="text-sm font-semibold uppercase tracking-wide text-green-800">Deine Auswahl</p>
        <h2 id="consent-title" className="mt-2 text-2xl font-bold">Cookies und externe Dienste</h2>
        <div id="consent-description" className="mt-4 space-y-3 text-sm leading-6 text-stone-700">
          <p>Wir laden vor deiner Auswahl keine optionalen Cookies, Analyse-Werkzeuge oder externen Dienste. Technisch notwendige Speicherung für Warenkorb, Admin-Anmeldung und diese Auswahl bleibt erforderlich.</p>
          <p>Wähle „Nur notwendige“ oder „Alle akzeptieren“. Deine Entscheidung wird lokal in diesem Browser gespeichert.</p>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => choose("necessary")} className="min-h-11 rounded-full border border-green-800 px-5 py-2 font-semibold text-green-900 hover:bg-green-50">
            Nur notwendige
          </button>
          <button type="button" onClick={() => choose("all")} className="min-h-11 rounded-full bg-green-800 px-5 py-2 font-semibold text-white hover:bg-green-900">
            Alle akzeptieren
          </button>
        </div>
        <p className="mt-5 text-sm text-stone-600">
          <Link href="/datenschutz" className="font-semibold text-green-900 underline">Datenschutz</Link>
          {" · "}
          <Link href="/impressum" className="font-semibold text-green-900 underline">Impressum</Link>
        </p>
      </section>
    </div>
  );
}
