import { describe, expect, it } from "vitest";
import {
  buildConfirmationMessage,
  type OrderConfirmationDetails,
} from "./message";

const order = {
  orderNumber: "SF-20270105-ABC12345",
  customerName: "Erika Mustermann",
  email: "erika@example.invalid",
  currency: "EUR",
  deliveryFeeCents: 499,
  totalCents: 3649,
  street: "Demo-Weg 1",
  postalCode: "94078",
  city: "Freyung",
  items: [
    {
      quantity: 7,
      productName: "Bauernbrot",
      unit: "Laib",
      totalCents: 3150,
    },
  ],
  tourday: {
    deliveryStart: new Date("2027-01-05T11:00:00.000Z"),
    deliveryEnd: new Date("2027-01-05T19:00:00.000Z"),
  },
} as OrderConfirmationDetails;

describe("buildConfirmationMessage", () => {
  it("builds a German order confirmation", () => {
    const message = buildConfirmationMessage(order);

    expect(message.to).toBe("erika@example.invalid");
    expect(message.subject).toBe(
      "Bestellung SF-20270105-ABC12345 bestätigt",
    );
    expect(message.text).toContain("7 × Bauernbrot");
    expect(message.text).toContain("36,49");
    expect(message.text).toContain("Lieferfenster");
    expect(message.text).toContain("Demo-Weg 1");
  });
});
