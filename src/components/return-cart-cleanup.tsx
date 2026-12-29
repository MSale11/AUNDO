"use client";

import { useEffect } from "react";
import { useCart } from "@/cart/cart-context";

export function ReturnCartCleanup({ enabled }: { enabled: boolean }) {
  const { clearCart, hydrated } = useCart();

  useEffect(() => {
    if (enabled && hydrated) {
      clearCart();
    }
  }, [clearCart, enabled, hydrated]);

  return null;
}
