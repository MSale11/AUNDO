"use client";

import { useEffect } from "react";
import { useCart } from "@/cart/cart-context";

export function ReturnCartCleanup({ enabled }: { enabled: boolean }) {
  const { clearCart } = useCart();

  useEffect(() => {
    if (enabled) {
      clearCart();
    }
  }, [clearCart, enabled]);

  return null;
}
