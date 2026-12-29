import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { deliverEmailMessage } from "./mailer";

const originalEnvironment = { ...process.env };
const temporaryDirectories: string[] = [];

afterEach(async () => {
  process.env = { ...originalEnvironment };
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true }),
    ),
  );
});

describe("mock mail outbox", () => {
  it("writes a local JSON line for E2E verification", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "sales-fce-mail-"));
    temporaryDirectories.push(directory);
    const outbox = path.join(directory, "mail.jsonl");
    process.env.MAIL_TRANSPORT = "mock";
    process.env.MOCK_MAIL_OUTBOX_PATH = outbox;
    const message = {
      to: "newsletter@example.invalid",
      subject: "Bestätigung",
      text: "https://127.0.0.1:3000/newsletter/bestaetigen?token=abc",
    };

    const messageId = await deliverEmailMessage(message);
    const lines = (await readFile(outbox, "utf8")).trim().split("\n");

    expect(messageId).toMatch(/^mock-/);
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0])).toEqual({ messageId, ...message });
  });
});
