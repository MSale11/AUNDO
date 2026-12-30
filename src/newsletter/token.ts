import { createHash, randomBytes } from "node:crypto";
import type { EmailMessage } from "@/email/message";

export const newsletterTokenTtlMs = 24 * 60 * 60 * 1000;

export class NewsletterValidationError extends Error {}

export function normalizeNewsletterEmail(raw: string): string {
  const email = raw.trim().toLowerCase();

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new NewsletterValidationError("Bitte gib eine gültige E-Mail-Adresse ein.");
  }

  return email;
}

export function createNewsletterToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashNewsletterToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function buildNewsletterConfirmationUrl(
  appUrl: string,
  token: string,
): string {
  const url = new URL("/newsletter/bestaetigen", appUrl);
  url.searchParams.set("token", token);
  return url.toString();
}

export function buildNewsletterMessage(
  email: string,
  confirmationUrl: string,
): EmailMessage {
  return {
    to: email,
    subject: "Bitte bestätige deine Newsletter-Anmeldung",
    text: [
      "Guten Tag,",
      "",
      "bitte bestätige deine Anmeldung zum Sale’s-FCE-Newsletter innerhalb von 24 Stunden:",
      confirmationUrl,
      "",
      "Wenn du dich nicht angemeldet hast, kannst du diese E-Mail ignorieren.",
      "",
      "Viele Grüße",
      "Dein Sale’s-FCE-Team",
    ].join("\n"),
  };
}
