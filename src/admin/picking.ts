import { OrderStatus } from "@prisma/client";

export const pickingOrderStatuses: OrderStatus[] = [OrderStatus.PAID, OrderStatus.ACCEPTED];

export type PickingItem = {
  productId: string | null;
  productName: string;
  unit: string;
  unitPriceCents: number;
  quantity: number;
  totalCents: number;
};

export type PickingOrder = {
  orderNumber: string;
  customerName: string;
  items: PickingItem[];
};

export type AggregatedPickingItem = {
  key: string;
  productName: string;
  unit: string;
  quantity: number;
  totalCents: number;
};

export type PickingList = {
  merchantName: string;
  merchantSlug: string;
  tourDate: Date;
  orders: PickingOrder[];
  items: AggregatedPickingItem[];
  totalQuantity: number;
  totalCents: number;
};

export function createPickingList(
  merchantName: string,
  merchantSlug: string,
  tourDate: Date,
  orders: PickingOrder[],
): PickingList {
  const items = new Map<string, AggregatedPickingItem>();
  let totalQuantity = 0;
  let totalCents = 0;

  for (const order of orders) {
    for (const item of order.items) {
      const key = item.productId ?? `${item.productName}|${item.unit}|${item.unitPriceCents}`;
      const current = items.get(key) ?? {
        key,
        productName: item.productName,
        unit: item.unit,
        quantity: 0,
        totalCents: 0,
      };
      current.quantity += item.quantity;
      current.totalCents += item.totalCents;
      items.set(key, current);
      totalQuantity += item.quantity;
      totalCents += item.totalCents;
    }
  }

  return {
    merchantName,
    merchantSlug,
    tourDate,
    orders,
    items: [...items.values()].sort((a, b) => a.productName.localeCompare(b.productName, "de")),
    totalQuantity,
    totalCents,
  };
}

function csvCell(value: string | number): string {
  let text = String(value);

  if (/^\s*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replaceAll('"', '""')}"`;
}

function csvMoney(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}

export function pickingListCsv(list: PickingList): string {
  const tourDate = list.tourDate.toISOString().slice(0, 10);
  const rows = [
    ["Lieferdatum", "Händler", "Bestellnummer", "Kunde", "Produkt", "Menge", "Einheit", "Einzelpreis EUR", "Summe EUR"],
    ...list.orders.flatMap((order) =>
      order.items.map((item) => [
        tourDate,
        list.merchantName,
        order.orderNumber,
        order.customerName,
        item.productName,
        item.quantity,
        item.unit,
        csvMoney(item.unitPriceCents),
        csvMoney(item.totalCents),
      ]),
    ),
  ];

  return `\uFEFF${rows.map((row) => row.map(csvCell).join(";")).join("\r\n")}\r\n`;
}
