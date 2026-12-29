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
    <div>
      <button
        type="button"
        onClick={handleAdd}
        aria-label={`${product.name} in den Warenkorb`}
        className="min-h-11 w-full rounded-full bg-green-800 px-4 py-2 text-sm font-semibold text-white hover:bg-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
      >
        {added ? "Hinzugefügt ✓" : "In den Warenkorb"}
      </button>
      <span aria-live="polite" className="sr-only">
        {added ? `${product.name} wurde in den Warenkorb gelegt.` : ""}
      </span>
    </div>
  );
}
