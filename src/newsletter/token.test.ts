import { describe, expect, it } from "vitest";
import {
  buildNewsletterConfirmationUrl,
  buildNewsletterMessage,
  createNewsletterToken,
  hashNewsletterToken,
  normalizeNewsletterEmail,
  NewsletterValidationError,
} from "./token";

describe("newsletter tokens and messages", () => {
  it("normalizes valid email addresses", () => {
    expect(normalizeNewsletterEmail("  PERSON@EXAMPLE.INVALID ")).toBe(
      "person@example.invalid",
    );
  });

  it.each(["", "invalid", "a@b", "a b@example.invalid", "a@example.invalid extra"])("rejects invalid email %s", (email) => {
    expect(() => normalizeNewsletterEmail(email)).toThrow(NewsletterValidationError);
  });

  it("creates unique raw tokens and stores only a SHA-256 hash", () => {
    const first = createNewsletterToken();
    const second = createNewsletterToken();
    const hash = hashNewsletterToken(first);

    expect(first).not.toBe(second);
    expect(first).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain(first);
    expect(hashNewsletterToken(first)).toBe(hash);
  });

  it("builds an encoded confirmation URL and plain-text message", () => {
    const url = buildNewsletterConfirmationUrl(
      "https://sales-fce.example",
      "abc_DEF-123",
    );
    const message = buildNewsletterMessage("person@example.invalid", url);

    expect(url).toBe(
      "https://sales-fce.example/newsletter/bestaetigen?token=abc_DEF-123",
    );
    expect(message).toMatchObject({
      to: "person@example.invalid",
      subject: "Bitte bestätige deine Newsletter-Anmeldung",
    });
    expect(message.text).toContain(url);
    expect(message.text).toContain("24 Stunden");
  });
});
