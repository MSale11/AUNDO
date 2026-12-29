"use client";

import { useState } from "react";
import { authClient } from "@/auth/client";

export function AdminLogoutButton() {
  const [submitting, setSubmitting] = useState(false);

  async function signOut() {
    setSubmitting(true);
    await authClient.signOut();
    window.location.assign("/admin/login");
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={submitting}
      className="min-h-11 rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold hover:bg-stone-100 disabled:cursor-wait"
    >
      {submitting ? "Abmeldung …" : "Abmelden"}
    </button>
  );
}
