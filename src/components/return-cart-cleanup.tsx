"use client";

import { useLayoutEffect } from "react";
import { useCart } from "@/cart/cart-context";

export function ReturnCartCleanup({ enabled }: { enabled: boolean }) {
  const { clearCart } = useCart();

  useLayoutEffect(() => {
    if (enabled) {
      clearCart();
    }
  }, [clearCart, enabled]);

  return null;
}
