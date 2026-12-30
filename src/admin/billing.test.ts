import { describe, expect, it } from "vitest";
import {
  calculateMerchantBilling,
  commissionPercentForMonth,
  merchantBillingCsv,
  parseBillingMonth,
} from "./billing";

const merchant = {
  id: "merchant-1",
  name: "Backstube",
  slug: "backstube",
  partnerSince: new Date("2024-01-01T00:00:00.000Z"),
  commissionPercent: "15.00",
  commissionTestStart: null,
};
const config = { minimumCommissionPercent: 12, loyaltyDiscountPerFullYear: 1 };

describe("merchant billing", () => {
  it("calculates gross product revenue, commission, payout and due date", () => {
    const result = calculateMerchantBilling(merchant, "2027-01", 2, 10_000, config);

    expect(result).toMatchObject({
      revenueCents: 10_000,
      commissionPercent: 12,
      commissionCents: 1200,
      payoutCents: 8800,
      loyaltyYears: 3,
    });
    expect(result.dueDate.toISOString()).toBe("2027-02-10T00:00:00.000Z");
  });

  it("applies zero percent for the start month and two following months", () => {
    const testMerchant = {
      ...merchant,
      commissionTestStart: new Date("2027-01-15T00:00:00.000Z"),
    };

    for (const month of ["2027-01", "2027-02", "2027-03"]) {
      expect(commissionPercentForMonth(testMerchant, parseBillingMonth(month).start, config)).toMatchObject({ percent: 0, isTestPhase: true });
    }

    expect(commissionPercentForMonth(testMerchant, parseBillingMonth("2026-12").start, config).isTestPhase).toBe(false);
    expect(commissionPercentForMonth(testMerchant, parseBillingMonth("2027-04").start, config)).toMatchObject({ percent: 12, isTestPhase: false });
  });

  it("counts loyalty only after a full anniversary and enforces the floor", () => {
    const anniversaryMerchant = {
      ...merchant,
      partnerSince: new Date("2024-01-31T00:00:00.000Z"),
      commissionPercent: "20",
    };

    expect(commissionPercentForMonth(anniversaryMerchant, parseBillingMonth("2026-12").start, config).loyaltyYears).toBe(2);
    expect(commissionPercentForMonth(anniversaryMerchant, parseBillingMonth("2027-01").start, config)).toMatchObject({ loyaltyYears: 3, percent: 17 });
    expect(commissionPercentForMonth(merchant, parseBillingMonth("2030-01").start, config).percent).toBe(12);
  });

  it("rounds commission to the nearest cent", () => {
    const result = calculateMerchantBilling(
      { ...merchant, commissionPercent: "12.5", partnerSince: new Date("2027-01-01T00:00:00.000Z") },
      "2027-01",
      1,
      101,
      config,
    );

    expect(result.commissionCents).toBe(13);
    expect(result.payoutCents).toBe(88);
  });

  it("creates a single-row German CSV export", () => {
    const result = calculateMerchantBilling(merchant, "2027-01", 2, 10_000, config);
    const csv = merchantBillingCsv(result);

    expect(csv).toContain('"Backstube";"2027-01";"2";"100,00";"12,00";"12,00";"88,00";"Nein";"3";"2027-02-10"');
    expect(csv.trim().split("\r\n")).toHaveLength(2);
  });

  it("rejects invalid months and negative amounts", () => {
    expect(() => parseBillingMonth("2027-13")).toThrow();
    expect(() => calculateMerchantBilling(merchant, "2027-01", 1, -1, config)).toThrow();
  });
});
