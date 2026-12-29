import { describe, expect, it } from "vitest";
import {
  AdminValidationError,
  parseDateValue,
  parseMerchantInput,
  parseProductInput,
} from "./validation";

function merchantForm(): FormData {
  const form = new FormData();
  form.set("slug", "backstube-test");
  form.set("name", "Backstube Test");
  form.set("story", "Regionale Demo-Backstube");
  form.set("photoUrl", "/images/haendler-backstube.svg");
  form.set("email", "BACKSTUBE@EXAMPLE.INVALID");
  form.set("phone", "+49 8551 123456");
  form.set("street", "Demo-Weg 1");
  form.set("postalCode", "94078");
  form.set("city", "Freyung");
  form.set("isFoundingPartner", "on");
  form.set("isActive", "on");
  form.set("partnerSince", "2027-01-01");
  form.set("commissionPercent", "15");
  form.set("commissionTestStart", "2027-01-01");
  return form;
}

describe("admin validation", () => {
  it("parses a complete merchant", () => {
    const result = parseMerchantInput(merchantForm());

    expect(result.slug).toBe("backstube-test");
    expect(result.email).toBe("backstube@example.invalid");
    expect(result.partnerSince.toISOString()).toBe("2027-01-01T00:00:00.000Z");
    expect(result.commissionPercent).toBe(15);
    expect(result.isFoundingPartner).toBe(true);
  });

  it.each([
    ["slug", "Ungültiger Slug"],
    ["postalCode", "1234"],
    ["commissionPercent", "101"],
    ["partnerSince", "2027-02-30"],
  ])("rejects invalid merchant field %s", (key, value) => {
    const form = merchantForm();
    form.set(key, value);

    expect(() => parseMerchantInput(form)).toThrow(AdminValidationError);
  });

  it("accepts an empty optional test phase", () => {
    const form = merchantForm();
    form.delete("commissionTestStart");

    expect(parseMerchantInput(form).commissionTestStart).toBeNull();
  });

  it("parses a product with integer cents", () => {
    const form = new FormData();
    form.set("merchantId", "merchant-1");
    form.set("categoryId", "category-1");
    form.set("slug", "bauernbrot");
    form.set("name", "Bauernbrot");
    form.set("description", "Ein Laib");
    form.set("priceCents", "450");
    form.set("unit", "Laib");
    form.set("imageUrl", "/images/produkt-demo.svg");
    form.set("isActive", "on");

    expect(parseProductInput(form)).toMatchObject({
      merchantId: "merchant-1",
      priceCents: 450,
      isActive: true,
    });
  });

  it("rejects fractional cents and remote image paths", () => {
    const form = new FormData();
    form.set("merchantId", "merchant-1");
    form.set("slug", "bauernbrot");
    form.set("name", "Bauernbrot");
    form.set("priceCents", "4.5");
    form.set("unit", "Laib");
    form.set("imageUrl", "https://example.invalid/brot.jpg");

    expect(() => parseProductInput(form)).toThrow(AdminValidationError);
  });

  it("rejects impossible calendar dates", () => {
    expect(() => parseDateValue("2027-02-29", "Datum")).toThrow(
      AdminValidationError,
    );
    expect(parseDateValue("2028-02-29", "Datum").toISOString()).toBe(
      "2028-02-29T00:00:00.000Z",
    );
  });
});
