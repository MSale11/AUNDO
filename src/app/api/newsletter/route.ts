import {
  NewsletterDeliveryError,
  subscribeToNewsletter,
} from "@/newsletter/service";
import { NewsletterValidationError } from "@/newsletter/token";
import {
  enforceRateLimit,
  newsletterRateLimiter,
} from "@/security/request-rate-limit";

const successMessage =
  "Wenn die Adresse registriert werden kann, erhältst du in Kürze eine E-Mail mit einem Bestätigungslink.";

export async function POST(request: Request) {
  const rateLimitResponse = enforceRateLimit(request, newsletterRateLimiter);
  if (rateLimitResponse) return rateLimitResponse;

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Ungültige Anfrage." }, { status: 400 });
  }

  const email =
    typeof body === "object" && body !== null && "email" in body
      ? (body as { email?: unknown }).email
      : null;

  if (typeof email !== "string") {
    return Response.json({ error: "Bitte gib eine gültige E-Mail-Adresse ein." }, { status: 400 });
  }

  try {
    await subscribeToNewsletter(email);
    return Response.json({ message: successMessage });
  } catch (error) {
    if (error instanceof NewsletterValidationError) {
      return Response.json({ error: error.message }, { status: 400 });
    }

    if (error instanceof NewsletterDeliveryError) {
      return Response.json(
        { error: "Die Bestätigungs-E-Mail konnte nicht gesendet werden. Bitte versuche es später erneut." },
        { status: 502 },
      );
    }

    return Response.json(
      { error: "Die Anmeldung ist derzeit nicht möglich." },
      { status: 500 },
    );
  }
}
