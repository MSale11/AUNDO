export const consentStorageKey = "sales-fce-consent-v1";

export type ConsentChoice = "necessary" | "all";

export type ConsentRecord = {
  version: 1;
  choice: ConsentChoice;
  updatedAt: string;
};

export function parseConsentRecord(raw: string | null): ConsentRecord | null {
  if (!raw) return null;

  try {
    const value: unknown = JSON.parse(raw);

    if (typeof value !== "object" || value === null) return null;

    const record = value as Record<string, unknown>;

    if (
      record.version !== 1 ||
      (record.choice !== "necessary" && record.choice !== "all") ||
      typeof record.updatedAt !== "string" ||
      Number.isNaN(Date.parse(record.updatedAt))
    ) {
      return null;
    }

    return {
      version: 1,
      choice: record.choice,
      updatedAt: record.updatedAt,
    };
  } catch {
    return null;
  }
}
