import { BillingStatus, OrderStatus, Prisma } from "@prisma/client";
import {
  BillingStateError,
  calculateMerchantBilling,
  parseBillingMonth,
  type MerchantBillingResult,
} from "@/admin/billing";
import { getRuntimeConfig } from "@/config/runtime";
import { prisma } from "@/lib/prisma";

export async function calculateMerchantBillingForMonth(
  merchantId: string,
  rawMonth: string,
): Promise<MerchantBillingResult | null> {
  const { start, endExclusive } = parseBillingMonth(rawMonth);
  const merchant = await prisma.merchant.findUnique({ where: { id: merchantId } });

  if (!merchant) return null;

  const [orders, { shop }] = await Promise.all([
    prisma.order.findMany({
      where: {
        status: OrderStatus.PAID,
        tourday: { deliveryDate: { gte: start, lt: endExclusive } },
        items: { some: { merchantId } },
      },
      include: { items: { where: { merchantId } } },
    }),
    getRuntimeConfig(),
  ]);
  const revenueCents = orders.reduce(
    (total, order) =>
      total + order.items.reduce((sum, item) => sum + item.totalCents, 0),
    0,
  );

  return calculateMerchantBilling(
    merchant,
    rawMonth,
    orders.length,
    revenueCents,
    shop,
  );
}

export async function exportMerchantBilling(
  merchantId: string,
  rawMonth: string,
): Promise<MerchantBillingResult | null> {
  const billing = await calculateMerchantBillingForMonth(merchantId, rawMonth);

  if (!billing) return null;

  await prisma.$transaction(
    async (transaction) => {
      const existing = await transaction.merchantBilling.findUnique({
        where: {
          merchantId_month: {
            merchantId,
            month: billing.monthStart,
          },
        },
      });

      if (existing && existing.status !== BillingStatus.DRAFT) {
        throw new BillingStateError(
          "Eine finalisierte oder bezahlte Abrechnung kann nicht überschrieben werden.",
        );
      }

      const data = {
        revenueCents: billing.revenueCents,
        commissionPercent: billing.commissionPercent,
        commissionCents: billing.commissionCents,
        payoutCents: billing.payoutCents,
        dueDate: billing.dueDate,
        exportedAt: new Date(),
      };

      await transaction.merchantBilling.upsert({
        where: {
          merchantId_month: {
            merchantId,
            month: billing.monthStart,
          },
        },
        update: data,
        create: {
          merchantId,
          month: billing.monthStart,
          status: BillingStatus.DRAFT,
          ...data,
        },
      });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );

  return billing;
}
