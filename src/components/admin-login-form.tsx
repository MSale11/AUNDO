"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/auth/client";

export function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const result = await authClient.signIn.email({ email, password });

    if (result.error) {
      setError("Anmeldung fehlgeschlagen. Prüfe E-Mail-Adresse und Passwort.");
      setSubmitting(false);
      return;
    }

    window.location.assign("/admin");
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <label className="block text-sm font-medium">
        E-Mail-Adresse
        <input
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700"
        />
      </label>
      <label className="block text-sm font-medium">
        Passwort
        <input
          type="password"
          required
          minLength={12}
          maxLength={128}
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1 min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700"
        />
      </label>
      {error ? <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p> : null}
      <button
        type="submit"
        disabled={submitting}
        className="min-h-11 w-full rounded-full bg-green-800 px-5 py-2 font-semibold text-white hover:bg-green-900 disabled:cursor-wait disabled:bg-stone-400"
      >
        {submitting ? "Anmeldung läuft …" : "Anmelden"}
      </button>
    </form>
  );
}
