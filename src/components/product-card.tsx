import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { formatMoney } from "@/commerce/money";
import type { ProductCardData } from "@/server/catalog";

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <Image
        src={product.imageUrl ?? "/images/produkt-demo.svg"}
        alt={`Produktbild: ${product.name}`}
        width={800}
        height={500}
        unoptimized
        className="aspect-[8/5] w-full object-cover"
      />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          {product.categoryName ? (
            <p className="text-xs font-semibold uppercase tracking-wide text-green-800">
              {product.categoryName}
            </p>
          ) : null}
          <h3 className="mt-1 text-xl font-semibold">{product.name}</h3>
          <Link
            href={`/haendler/${product.merchantSlug}#sortiment`}
            className="text-sm text-stone-600 underline decoration-stone-300 underline-offset-4 hover:text-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
          >
            {product.merchantName}
          </Link>
        </div>
        {product.description ? (
          <p className="flex-1 text-sm leading-6 text-stone-600">
            {product.description}
          </p>
        ) : null}
        <p className="text-lg font-bold text-green-950">
          {formatMoney(product.priceCents)}{" "}
          <span className="text-sm font-normal text-stone-600">
            / {product.unit}
          </span>
        </p>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
