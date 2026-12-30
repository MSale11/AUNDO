import { describe, expect, it } from "vitest";
import { createPickingList, pickingListCsv } from "./picking";

const orders = [
  {
    orderNumber: "SF-1",
    customerName: "Erika Mustermann",
    items: [
      { productId: "product-1", productName: "Bauernbrot", unit: "Laib", unitPriceCents: 450, quantity: 2, totalCents: 900 },
      { productId: "product-2", productName: "Apfel; \"Spezial\"", unit: "Stück", unitPriceCents: 350, quantity: 1, totalCents: 350 },
    ],
  },
  {
    orderNumber: "SF-2",
    customerName: "=HYPERLINK(\"https://example.invalid\")",
    items: [
      { productId: "product-1", productName: "Bauernbrot", unit: "Laib", unitPriceCents: 450, quantity: 3, totalCents: 1350 },
    ],
  },
];

describe("picking lists", () => {
  it("aggregates products across orders", () => {
    const list = createPickingList("Backstube", "backstube", new Date("2027-01-05T00:00:00.000Z"), orders);

    expect(list.items).toHaveLength(2);
    expect(list.items.find((item) => item.productName === "Bauernbrot")).toMatchObject({ quantity: 5, totalCents: 2250 });
    expect(list.totalQuantity).toBe(6);
    expect(list.totalCents).toBe(2600);
  });

  it("creates German CSV with escaped cells and formula protection", () => {
    const list = createPickingList("Backstube", "backstube", new Date("2027-01-05T00:00:00.000Z"), orders);
    const csv = pickingListCsv(list);

    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"Apfel; ""Spezial"""');
    expect(csv).toContain('"4,50"');
    expect(csv).toContain('"\'=HYPERLINK(""https://example.invalid"")"');
    expect(csv).toContain('"2027-01-05";"Backstube";"SF-1"');
  });

  it("uses snapshot data when a product was deleted", () => {
    const list = createPickingList("Backstube", "backstube", new Date("2027-01-05T00:00:00.000Z"), [
      {
        orderNumber: "SF-3",
        customerName: "Kunde",
        items: [{ productId: null, productName: "Alt produkt", unit: "Stück", unitPriceCents: 100, quantity: 1, totalCents: 100 }],
      },
    ]);

    expect(list.items[0].key).toBe("Alt produkt|Stück|100");
  });
});
