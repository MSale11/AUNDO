import Link from "next/link";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductVisual } from "@/components/product-visual";
import { formatMoney } from "@/commerce/money";
import type { ProductCardData } from "@/server/catalog";

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <article className="card-shell flex h-full flex-col overflow-hidden">
      <ProductVisual
        name={product.name}
        categoryName={product.categoryName}
        imageUrl={product.imageUrl}
        className="aspect-[8/5] w-full"
      />
      <div className="flex flex-1 flex-col p-5">
        <div>
          {product.categoryName ? (
            <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-brand-700">
              {product.categoryName}
            </p>
          ) : null}
          <h3 className="mt-1 text-xl font-bold text-brand-950">{product.name}</h3>
          <Link
            href={`/haendler/${product.merchantSlug}#sortiment`}
            className="mt-1 inline-block text-sm text-muted underline decoration-stone-300 underline-offset-4 hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
          >
            {product.merchantName} <span aria-hidden="true">→</span>
          </Link>
        </div>
        {product.description ? (
          <p className="mt-3 flex-1 text-sm leading-6 text-muted">
            {product.description}
          </p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
          <p className="text-lg font-extrabold text-brand-950">
            {formatMoney(product.priceCents)}
            <span className="mt-0.5 block text-xs font-normal text-muted">
              pro {product.unit}
            </span>
          </p>
          <AddToCartButton product={product} />
        </div>
      </div>
    </article>
  );
}
