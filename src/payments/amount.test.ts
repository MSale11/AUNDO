import { describe, expect, it } from "vitest";
import { amountToCents, centsToAmount } from "./amount";

describe("payment amounts", () => {
  it.each([
    [0, "0.00"],
    [499, "4.99"],
    [3649, "36.49"],
    [100000, "1000.00"],
  ])("formats %i cents as %s", (cents, amount) => {
    expect(centsToAmount(cents)).toBe(amount);
    expect(amountToCents(amount)).toBe(cents);
  });

  it("accepts one decimal place", () => {
    expect(amountToCents("12.5")).toBe(1250);
  });

  it.each(["-1.00", "1.234", "abc"])("rejects %s", (value) => {
    expect(() => amountToCents(value)).toThrow();
  });
});
