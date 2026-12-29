import {
  AdminValidationError,
  parseNumberValue,
  requiredText,
} from "./validation";

export type SettingsInput = {
  minimumOrderValueCents: number;
  deliveryFeeCents: number;
  freeDeliveryFromCents: number;
  currency: string;
  standardCommissionPercent: number;
  minimumCommissionPercent: number;
  loyaltyDiscountPerFullYear: number;
  startHour: number;
  endHour: number;
  cutoffTime: string;
};

function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function money(formData: FormData, key: string, label: string): number {
  const raw = field(formData, key);
  const amount = parseNumberValue(raw, label, 0, 1_000_000);
  const cents = amount * 100;

  if (!Number.isInteger(cents)) {
    throw new AdminValidationError(`${label} darf höchstens zwei Nachkommastellen haben.`);
  }

  return cents;
}

function percent(formData: FormData, key: string, label: string): number {
  return parseNumberValue(field(formData, key), label, 0, 100);
}

function hour(formData: FormData, key: string, label: string, minimum: number): number {
  return parseNumberValue(field(formData, key), label, minimum, 23, true);
}

export function parseSettingsInput(formData: FormData): SettingsInput {
  const currency = requiredText(formData, "currency", "Währung", 3).toUpperCase();

  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new AdminValidationError("Die Währung muss ein dreibuchstabiger ISO-Code sein.");
  }

  const cutoffTime = field(formData, "cutoffTime");

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(cutoffTime)) {
    throw new AdminValidationError("Der Bestell-Cutoff muss eine gültige Uhrzeit im HH:MM-Format sein.");
  }

  const input: SettingsInput = {
    minimumOrderValueCents: money(formData, "minimumOrderValue", "Mindestbestellwert"),
    deliveryFeeCents: money(formData, "deliveryFee", "Liefergebühr"),
    freeDeliveryFromCents: money(formData, "freeDeliveryFrom", "Portofrei-Grenze"),
    currency,
    standardCommissionPercent: percent(formData, "standardCommissionPercent", "Standardprovision"),
    minimumCommissionPercent: percent(formData, "minimumCommissionPercent", "Provisionsuntergrenze"),
    loyaltyDiscountPerFullYear: parseNumberValue(
      field(formData, "loyaltyDiscountPerFullYear"),
      "Treuerabatt",
      0,
      100,
    ),
    startHour: hour(formData, "startHour", "Lieferbeginn", 0),
    endHour: hour(formData, "endHour", "Lieferende", 1),
    cutoffTime,
  };

  if (input.minimumCommissionPercent > input.standardCommissionPercent) {
    throw new AdminValidationError("Die Provisionsuntergrenze darf nicht über der Standardprovision liegen.");
  }

  if (input.startHour >= input.endHour) {
    throw new AdminValidationError("Der Lieferbeginn muss vor dem Lieferende liegen.");
  }

  if (input.freeDeliveryFromCents < input.minimumOrderValueCents) {
    throw new AdminValidationError("Die Portofrei-Grenze darf nicht unter dem Mindestbestellwert liegen.");
  }

  return input;
}

export function settingsConfigEntries(input: SettingsInput) {
  return [
    { key: "shop.minimumOrderValueCents", value: input.minimumOrderValueCents, description: "Mindestbestellwert in Cent" },
    { key: "shop.deliveryFeeCents", value: input.deliveryFeeCents, description: "Liefergebühr in Cent" },
    { key: "shop.freeDeliveryFromCents", value: input.freeDeliveryFromCents, description: "Portofrei-Grenze in Cent" },
    { key: "shop.currency", value: input.currency, description: "Shop-Währung" },
    { key: "commission.standardPercent", value: input.standardCommissionPercent, description: "Standardprovision in Prozent" },
    { key: "commission.minimumPercent", value: input.minimumCommissionPercent, description: "Provisionsuntergrenze in Prozent" },
    { key: "commission.loyaltyDiscountPerFullYear", value: input.loyaltyDiscountPerFullYear, description: "Treuerabatt je vollem Jahr in Prozentpunkten" },
    { key: "delivery.startHour", value: input.startHour, description: "Beginn des Lieferfensters" },
    { key: "delivery.endHour", value: input.endHour, description: "Ende des Lieferfensters" },
    { key: "delivery.cutoffTime", value: input.cutoffTime, description: "Bestell-Cutoff in Europe/Berlin" },
  ];
}
