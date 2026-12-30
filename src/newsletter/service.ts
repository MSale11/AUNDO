import { NewsletterStatus } from "@prisma/client";
import { deliverEmailMessage } from "@/email/mailer";
import { prisma } from "@/lib/prisma";
import { getAppUrl } from "@/payments/config";
import {
  buildNewsletterConfirmationUrl,
  buildNewsletterMessage,
  createNewsletterToken,
  hashNewsletterToken,
  normalizeNewsletterEmail,
  newsletterTokenTtlMs,
} from "./token";

export class NewsletterDeliveryError extends Error {}

export async function subscribeToNewsletter(
  rawEmail: string,
): Promise<"pending" | "confirmed"> {
  const email = normalizeNewsletterEmail(rawEmail);
  const existing = await prisma.newsletterSubscriber.findUnique({
    where: { email },
  });

  if (existing?.status === NewsletterStatus.CONFIRMED) {
    return "confirmed";
  }

  const token = createNewsletterToken();
  const data = {
    email,
    status: NewsletterStatus.PENDING,
    tokenHash: hashNewsletterToken(token),
    tokenExpiresAt: new Date(Date.now() + newsletterTokenTtlMs),
    confirmedAt: null,
    unsubscribedAt: null,
  };
  await prisma.newsletterSubscriber.upsert({
    where: { email },
    update: data,
    create: data,
  });

  const confirmationUrl = buildNewsletterConfirmationUrl(getAppUrl(), token);

  try {
    await deliverEmailMessage(buildNewsletterMessage(email, confirmationUrl));
  } catch {
    throw new NewsletterDeliveryError(
      "Die Bestätigungs-E-Mail konnte nicht gesendet werden.",
    );
  }

  return "pending";
}

export async function confirmNewsletterSubscription(
  rawToken: string,
): Promise<"confirmed" | "invalid"> {
  if (!rawToken || rawToken.length > 256) return "invalid";

  const tokenHash = hashNewsletterToken(rawToken);
  const subscriber = await prisma.newsletterSubscriber.findUnique({
    where: { tokenHash },
  });

  if (
    !subscriber ||
    subscriber.status !== NewsletterStatus.PENDING ||
    !subscriber.tokenExpiresAt ||
    subscriber.tokenExpiresAt <= new Date()
  ) {
    return "invalid";
  }

  const confirmed = await prisma.newsletterSubscriber.updateMany({
    where: {
      id: subscriber.id,
      status: NewsletterStatus.PENDING,
      tokenHash,
      tokenExpiresAt: { gt: new Date() },
    },
    data: {
      status: NewsletterStatus.CONFIRMED,
      confirmedAt: new Date(),
      tokenHash: null,
      tokenExpiresAt: null,
    },
  });

  return confirmed.count === 1 ? "confirmed" : "invalid";
}
