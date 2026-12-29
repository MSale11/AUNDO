import { describe, expect, it } from "vitest";
import {
  fingerprintCheckoutInput,
  parseCheckoutInput,
} from "./validation";

const validInput = {
  customer: {
    firstName: "Erika",
    lastName: "Mustermann",
    email: "ERIKA@example.invalid",
    phone: "+49 8551 123456",
    street: "Demo-Weg 1",
    postalCode: "94078",
    city: "Freyung",
    country: "DE",
  },
  items: [{ productId: "product-1", quantity: 2 }],
  method: "creditcard",
  tourDate: "2027-01-05",
  deliveryConfirmed: true,
  checkoutKey: "123e4567-e89b-42d3-a456-426614174000",
};

describe("parseCheckoutInput", () => {
  it("accepts and normalizes a valid checkout", () => {
    expect(parseCheckoutInput(validInput)).toMatchObject({
      customer: { email: "erika@example.invalid" },
      method: "creditcard",
      deliveryConfirmed: true,
    });
  });

  it("merges duplicate products and sorts them", () => {
    const result = parseCheckoutInput({
      ...validInput,
      items: [
        { productId: "product-b", quantity: 1 },
        { productId: "product-a", quantity: 1 },
        { productId: "product-b", quantity: 2 },
      ],
    });

    expect(result.items).toEqual([
      { productId: "product-a", quantity: 1 },
      { productId: "product-b", quantity: 3 },
    ]);
  });

  it.each(["directdebit", "paypal"])("rejects unsupported method %s", (method) => {
    expect(() => parseCheckoutInput({ ...validInput, method })).toThrow(
      "Zahlart",
    );
  });

  it("rejects invalid customer data", () => {
    expect(() =>
      parseCheckoutInput({
        ...validInput,
        customer: { ...validInput.customer, email: "invalid" },
      }),
    ).toThrow("E-Mail");
    expect(() =>
      parseCheckoutInput({
        ...validInput,
        customer: { ...validInput.customer, postalCode: "1234" },
      }),
    ).toThrow("Postleitzahl");
  });

  it("requires delivery confirmation", () => {
    expect(() =>
      parseCheckoutInput({ ...validInput, deliveryConfirmed: false }),
    ).toThrow("Lieferfenster");
  });

  it("creates a stable fingerprint independent of key and item order", () => {
    const first = parseCheckoutInput(validInput);
    const second = parseCheckoutInput({
      ...validInput,
      checkoutKey: "123e4567-e89b-42d3-a456-426614174001",
      items: [
        { productId: "product-2", quantity: 1 },
        { productId: "product-1", quantity: 2 },
      ],
    });
    const firstWithSecondItem = parseCheckoutInput({
      ...validInput,
      items: [
        { productId: "product-1", quantity: 2 },
        { productId: "product-2", quantity: 1 },
      ],
    });

    expect(fingerprintCheckoutInput(firstWithSecondItem)).toBe(
      fingerprintCheckoutInput(second),
    );
    expect(fingerprintCheckoutInput(first)).not.toBe(
      fingerprintCheckoutInput(second),
    );
  });
});
