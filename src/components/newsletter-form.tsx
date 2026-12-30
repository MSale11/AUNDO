"use client";

import { useState, type FormEvent } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = (await response.json()) as { message?: string; error?: string };

      if (!response.ok) {
        throw new Error(result.error ?? "Die Anmeldung ist derzeit nicht möglich.");
      }

      setMessage(result.message ?? "Bitte prüfe dein Postfach.");
      setEmail("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Die Anmeldung ist derzeit nicht möglich.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6">
      <label className="block text-sm font-medium">
        E-Mail-Adresse
        <input
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700"
        />
      </label>
      <button type="submit" disabled={submitting} className="mt-4 min-h-11 rounded-full bg-green-800 px-6 py-2 font-semibold text-white hover:bg-green-900 disabled:cursor-wait disabled:bg-stone-400">
        {submitting ? "Anmeldung läuft …" : "Newsletter anmelden"}
      </button>
      {message ? <p role="status" className="mt-4 rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-900">{message}</p> : null}
      {error ? <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p> : null}
    </form>
  );
}
