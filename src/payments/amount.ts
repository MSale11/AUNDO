export function centsToAmount(cents: number): string {
  if (!Number.isInteger(cents) || cents < 0) {
    throw new Error("Amount must be a non-negative integer in cents.");
  }

  return (cents / 100).toFixed(2);
}

export function amountToCents(value: string): number {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value);

  if (!match) {
    throw new Error("Invalid decimal amount.");
  }

  const euros = Number(match[1]);
  const cents = Number((match[2] ?? "").padEnd(2, "0"));
  const result = euros * 100 + cents;

  if (!Number.isSafeInteger(result)) {
    throw new Error("Amount is too large.");
  }

  return result;
}
