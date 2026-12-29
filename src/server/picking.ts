import {
  createPickingList,
  pickingOrderStatuses,
  type PickingList,
} from "@/admin/picking";
import { prisma } from "@/lib/prisma";

export async function getPickingList(
  tourdayId: string,
  merchantId: string,
): Promise<PickingList | null> {
  const [tourday, merchant] = await Promise.all([
    prisma.tourday.findUnique({ where: { id: tourdayId } }),
    prisma.merchant.findUnique({ where: { id: merchantId } }),
  ]);

  if (!tourday || !merchant) return null;

  const orders = await prisma.order.findMany({
    where: {
      tourdayId,
      status: { in: pickingOrderStatuses },
      items: { some: { merchantId } },
    },
    include: { items: { where: { merchantId } } },
    orderBy: { orderNumber: "asc" },
  });

  return createPickingList(
    merchant.name,
    merchant.slug,
    tourday.deliveryDate,
    orders.map((order) => ({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      items: order.items,
    })),
  );
}
