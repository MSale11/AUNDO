import { describe, expect, it } from "vitest";
import { parseConsentRecord } from "./consent";

describe("consent records", () => {
  it.each(["necessary", "all"] as const)("accepts a valid %s choice", (choice) => {
    const raw = JSON.stringify({ version: 1, choice, updatedAt: "2027-01-01T00:00:00.000Z" });

    expect(parseConsentRecord(raw)).toEqual({
      version: 1,
      choice,
      updatedAt: "2027-01-01T00:00:00.000Z",
    });
  });

  it.each([
    null,
    "not-json",
    "null",
    JSON.stringify({ version: 2, choice: "all", updatedAt: "2027-01-01" }),
    JSON.stringify({ version: 1, choice: "invalid", updatedAt: "2027-01-01" }),
    JSON.stringify({ version: 1, choice: "all", updatedAt: "invalid" }),
  ])("rejects missing or invalid records", (raw) => {
    expect(parseConsentRecord(raw)).toBeNull();
  });
});
