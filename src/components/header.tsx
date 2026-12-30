"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/cart/cart-context";
import { Brand } from "@/components/brand";

const navigationClass =
  "inline-flex min-h-11 items-center rounded-full px-3 py-2 text-sm font-semibold text-muted transition-colors hover:bg-brand-100 hover:text-brand-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-honey aria-current:bg-brand-100 aria-current:text-brand-950";

export function Header() {
  const pathname = usePathname();
  const { itemCount, hydrated } = useCart();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const count = hydrated ? itemCount : 0;

  return (
    <>
      <div className="bg-brand-950 text-brand-100">
        <div className="container-shell flex flex-wrap items-center justify-between gap-x-4 text-xs">
          <p className="py-2">Regionaler Marktplatz für Freyung-Grafenau</p>
          <Link
            href="/produkte"
            className="inline-flex min-h-11 items-center gap-2 font-bold text-white underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-honey"
          >
            Sortiment entdecken <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur-md">
        <div className="container-shell flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
          <Brand />
          <nav
            aria-label="Hauptnavigation"
            className="flex flex-wrap items-center gap-1"
          >
            <Link
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              className={navigationClass}
            >
              Start
            </Link>
            <Link
              href="/produkte"
              aria-current={pathname.startsWith("/produkte") ? "page" : undefined}
              className={navigationClass}
            >
              Produkte
            </Link>
            <Link href="/#haendler" className={navigationClass}>
              Händler
            </Link>
            <Link
              href="/warenkorb"
              aria-label={`Warenkorb (${count})`}
              aria-current={pathname === "/warenkorb" ? "page" : undefined}
              className={`button-primary ml-auto px-4 py-2 sm:ml-2 ${
                pathname === "/warenkorb" ? "bg-brand-950" : ""
              }`}
            >
              <span>Warenkorb</span>
              <span className="grid min-h-6 min-w-6 place-items-center rounded-full bg-white px-1.5 text-xs font-extrabold text-brand-900">
                {count}
              </span>
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
