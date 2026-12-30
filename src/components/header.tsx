"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/cart/cart-context";

export function Header() {
  const pathname = usePathname();
  const { itemCount, hydrated } = useCart();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="rounded-md text-xl font-bold text-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
        >
          Sale’s FCE
          <span className="ml-2 text-sm font-normal text-stone-600">
            Regional für Freyung-Grafenau
          </span>
        </Link>
        <nav
          aria-label="Hauptnavigation"
          className="flex flex-wrap items-center gap-2 text-sm font-medium"
        >
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className="rounded-full px-3 py-2 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 aria-current:bg-green-100 aria-current:text-green-900"
          >
            Start
          </Link>
          <Link
            href="/produkte"
            aria-current={pathname.startsWith("/produkte") ? "page" : undefined}
            className="rounded-full px-3 py-2 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 aria-current:bg-green-100 aria-current:text-green-900"
          >
            Produkte
          </Link>
          <Link
            href="/#haendler"
            className="rounded-full px-3 py-2 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
          >
            Händler
          </Link>
          <Link
            href="/warenkorb"
            aria-current={pathname === "/warenkorb" ? "page" : undefined}
            className="rounded-full bg-green-800 px-4 py-2 text-white hover:bg-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 aria-current:bg-green-950"
          >
            Warenkorb ({hydrated ? itemCount : 0})
          </Link>
        </nav>
      </div>
    </header>
  );
}
