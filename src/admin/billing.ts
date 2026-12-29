import { createCsv, csvMoney } from "./csv";

export const commissionTestPhaseMonths = 3;

export class BillingValidationError extends Error {}
export class BillingStateError extends Error {}

export type BillingMerchant = {
  id: string;
  name: string;
  slug: string;
  partnerSince: Date;
  commissionPercent: number | string | { toString(): string };
  commissionTestStart: Date | null;
};

export type BillingConfig = {
  minimumCommissionPercent: number;
  loyaltyDiscountPerFullYear: number;
};

export type MerchantBillingResult = {
  merchantId: string;
  merchantName: string;
  merchantSlug: string;
  month: string;
  monthStart: Date;
  orderCount: number;
  revenueCents: number;
  commissionPercent: number;
  commissionCents: number;
  payoutCents: number;
  dueDate: Date;
  isTestPhase: boolean;
  loyaltyYears: number;
};

export function parseBillingMonth(raw: string): { month: string; start: Date; endExclusive: Date } {
  const match = /^(\d{4})-(\d{2})$/.exec(raw);

  if (!match) {
    throw new BillingValidationError("Der Abrechnungsmonat muss im Format JJJJ-MM angegeben werden.");
  }

  const year = Number(match[1]);
  const month = Number(match[2]);

  if (month < 1 || month > 12) {
    throw new BillingValidationError("Der Abrechnungsmonat ist ungültig.");
  }

  return {
    month: raw,
    start: new Date(Date.UTC(year, month - 1, 1)),
    endExclusive: new Date(Date.UTC(year, month, 1)),
  };
}

function monthIndex(date: Date): number {
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

function fullYearsAt(date: Date, anniversary: Date): number {
  let years = date.getUTCFullYear() - anniversary.getUTCFullYear();
  const beforeAnniversary =
    date.getUTCMonth() < anniversary.getUTCMonth() ||
    (date.getUTCMonth() === anniversary.getUTCMonth() && date.getUTCDate() < anniversary.getUTCDate());

  if (beforeAnniversary) years -= 1;
  return Math.max(0, years);
}

export function commissionPercentForMonth(
  merchant: BillingMerchant,
  monthStart: Date,
  config: BillingConfig,
): { percent: number; isTestPhase: boolean; loyaltyYears: number } {
  const currentMonth = monthIndex(monthStart);
  const testStart = merchant.commissionTestStart;
  const isTestPhase = Boolean(
    testStart &&
      currentMonth >= monthIndex(testStart) &&
      currentMonth < monthIndex(testStart) + commissionTestPhaseMonths,
  );

  if (isTestPhase) {
    return { percent: 0, isTestPhase, loyaltyYears: 0 };
  }

  const monthEnd = new Date(
    Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0),
  );
  const loyaltyYears = fullYearsAt(monthEnd, merchant.partnerSince);
  const basePercent = Number(merchant.commissionPercent.toString());
  const percent = Math.max(
    config.minimumCommissionPercent,
    basePercent - loyaltyYears * config.loyaltyDiscountPerFullYear,
  );

  return {
    percent: Math.round(percent * 100) / 100,
    isTestPhase,
    loyaltyYears,
  };
}

export function calculateMerchantBilling(
  merchant: BillingMerchant,
  rawMonth: string,
  orderCount: number,
  revenueCents: number,
  config: BillingConfig,
): MerchantBillingResult {
  const { month, start, endExclusive } = parseBillingMonth(rawMonth);

  if (!Number.isInteger(orderCount) || orderCount < 0 || !Number.isInteger(revenueCents) || revenueCents < 0) {
    throw new BillingValidationError("Bestellanzahl und Umsatz müssen nichtnegative ganze Zahlen sein.");
  }

  const commission = commissionPercentForMonth(merchant, start, config);
  const basisPoints = Math.round(commission.percent * 100);
  const commissionCents = Math.round((revenueCents * basisPoints) / 10_000);

  return {
    merchantId: merchant.id,
    merchantName: merchant.name,
    merchantSlug: merchant.slug,
    month,
    monthStart: start,
    orderCount,
    revenueCents,
    commissionPercent: commission.percent,
    commissionCents,
    payoutCents: revenueCents - commissionCents,
    dueDate: new Date(Date.UTC(endExclusive.getUTCFullYear(), endExclusive.getUTCMonth(), 10)),
    isTestPhase: commission.isTestPhase,
    loyaltyYears: commission.loyaltyYears,
  };
}

export function merchantBillingCsv(billing: MerchantBillingResult): string {
  return createCsv([
    ["Händler", "Monat", "Bestellungen", "Warenumsatz brutto EUR", "Provisionssatz %", "Provision EUR", "Auszahlungsbetrag EUR", "0-%-Testphase", "Treuejahre", "Fälligkeitsdatum"],
    [
      billing.merchantName,
      billing.month,
      billing.orderCount,
      csvMoney(billing.revenueCents),
      billing.commissionPercent.toFixed(2).replace(".", ","),
      csvMoney(billing.commissionCents),
      csvMoney(billing.payoutCents),
      billing.isTestPhase ? "Ja" : "Nein",
      billing.loyaltyYears,
      billing.dueDate.toISOString().slice(0, 10),
    ],
  ]);
}
