import { describe, expect, it } from "vitest";
import { parseSettingsInput, settingsConfigEntries } from "./settings";
import { AdminValidationError } from "./validation";

function settingsForm(): FormData {
  const form = new FormData();
  form.set("minimumOrderValue", "30,00");
  form.set("deliveryFee", "4.99");
  form.set("freeDeliveryFrom", "80");
  form.set("currency", "eur");
  form.set("standardCommissionPercent", "15");
  form.set("minimumCommissionPercent", "12");
  form.set("loyaltyDiscountPerFullYear", "1");
  form.set("startHour", "12");
  form.set("endHour", "20");
  form.set("cutoffTime", "23:59");
  return form;
}

describe("admin settings", () => {
  it("parses German money input and creates all config entries", () => {
    const input = parseSettingsInput(settingsForm());
    const entries = settingsConfigEntries(input);

    expect(input.minimumOrderValueCents).toBe(3000);
    expect(input.deliveryFeeCents).toBe(499);
    expect(input.currency).toBe("EUR");
    expect(entries).toHaveLength(10);
  });

  it.each([
    ["minimumOrderValue", "30.001"],
    ["minimumCommissionPercent", "16"],
    ["startHour", "20"],
    ["cutoffTime", "24:00"],
    ["freeDeliveryFrom", "20"],
  ])("rejects inconsistent field %s", (key, value) => {
    const form = settingsForm();
    form.set(key, value);

    expect(() => parseSettingsInput(form)).toThrow(AdminValidationError);
  });
});
