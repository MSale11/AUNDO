import { randomUUID } from "node:crypto";
import nodemailer, { type Transporter } from "nodemailer";
import {
  areMockServicesEnabled,
  getMailTransportName,
} from "@/payments/config";
import type { ConfirmationMessage } from "./message";

const globalForMailer = globalThis as unknown as {
  transporter: Transporter | undefined;
};

function requiredEnvironment(key: string): string {
  const value = process.env[key];

  if (!value) {
    throw new Error(`${key} is not configured.`);
  }

  return value;
}

function getTransporter(): Transporter {
  if (globalForMailer.transporter) {
    return globalForMailer.transporter;
  }

  const port = Number(requiredEnvironment("SMTP_PORT"));

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT is invalid.");
  }

  globalForMailer.transporter = nodemailer.createTransport({
    host: requiredEnvironment("SMTP_HOST"),
    port,
    secure: process.env.SMTP_SECURE === "true",
    requireTLS: process.env.SMTP_REQUIRE_TLS !== "false",
    auth: {
      user: requiredEnvironment("SMTP_USER"),
      pass: requiredEnvironment("SMTP_PASSWORD"),
    },
  });

  return globalForMailer.transporter;
}

export async function deliverConfirmationMessage(
  message: ConfirmationMessage,
): Promise<string> {
  const transport = getMailTransportName();

  if (transport === "mock") {
    if (!areMockServicesEnabled()) {
      throw new Error("Mock mail transport is disabled.");
    }

    return `mock-${randomUUID()}`;
  }

  const result = await getTransporter().sendMail({
    from: requiredEnvironment("MAIL_FROM"),
    to: message.to,
    subject: message.subject,
    text: message.text,
  });

  return result.messageId;
}
