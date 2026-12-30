"use client";

import { useState } from "react";
import { useCart } from "@/cart/cart-context";
import type { CartProduct } from "@/commerce/cart";

export function AddToCartButton({ product }: { product: CartProduct }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addItem(product);
    setAdded(true);
  }

  return (
    <div className="w-full sm:w-auto">
      <button
        type="button"
        onClick={handleAdd}
        aria-label={`${product.name} in den Warenkorb`}
        className="min-h-11 w-full rounded-full bg-brand-900 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2"
      >
        {added ? "Hinzugefügt ✓" : "Hinzufügen +"}
      </button>
      <span aria-live="polite" className="sr-only">
        {added ? `${product.name} wurde in den Warenkorb gelegt.` : ""}
      </span>
    </div>
  );
}
