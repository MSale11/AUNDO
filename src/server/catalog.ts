import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type CatalogProduct = Prisma.ProductGetPayload<{
  include: {
    merchant: { select: { id: true; name: true; slug: true } };
    category: { select: { name: true; slug: true } };
  };
}>;

export type ProductCardData = {
  productId: string;
  merchantId: string;
  merchantName: string;
  merchantSlug: string;
  name: string;
  description: string | null;
  priceCents: number;
  unit: string;
  imageUrl: string | null;
  categoryName: string | null;
};

const productInclude = {
  merchant: { select: { id: true, name: true, slug: true } },
  category: { select: { name: true, slug: true } },
} satisfies Prisma.ProductInclude;

export function toProductCard(product: CatalogProduct): ProductCardData {
  return {
    productId: product.id,
    merchantId: product.merchantId,
    merchantName: product.merchant.name,
    merchantSlug: product.merchant.slug,
    name: product.name,
    description: product.description,
    priceCents: product.priceCents,
    unit: product.unit,
    imageUrl: product.imageUrl,
    categoryName: product.category?.name ?? null,
  };
}

export async function listMerchants() {
  return prisma.merchant.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { products: { where: { isActive: true } } },
      },
    },
  });
}

export async function getMerchantBySlug(slug: string) {
  return prisma.merchant.findFirst({
    where: { slug, isActive: true },
  });
}

export async function listProducts(merchantSlug?: string) {
  return prisma.product.findMany({
    where: {
      isActive: true,
      merchant: {
        isActive: true,
        ...(merchantSlug ? { slug: merchantSlug } : {}),
      },
    },
    include: productInclude,
    orderBy: { name: "asc" },
  });
}
