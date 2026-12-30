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
      <label className="block text-sm font-bold text-brand-950">
        E-Mail-Adresse
        <input
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="input-shell"
        />
      </label>
      <button type="submit" disabled={submitting} className="button-primary mt-4">
        {submitting ? "Anmeldung läuft …" : "Newsletter anmelden"}
      </button>
      {message ? <p role="status" className="mt-4 rounded-2xl bg-brand-50 p-4 text-sm leading-6 text-brand-900">{message}</p> : null}
      {error ? <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-800">{error}</p> : null}
    </form>
  );
}
