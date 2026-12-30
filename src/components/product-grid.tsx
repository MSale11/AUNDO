import { ProductCard } from "@/components/product-card";
import type { ProductCardData } from "@/server/catalog";

export function ProductGrid({
  products,
  className = "",
}: {
  products: ProductCardData[];
  className?: string;
}) {
  const columns =
    products.length === 2
      ? "sm:grid-cols-2"
      : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={`grid gap-6 ${columns} ${className}`}>
      {products.map((product) => (
        <ProductCard key={product.productId} product={product} />
      ))}
    </div>
  );
}
