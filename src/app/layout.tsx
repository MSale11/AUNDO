import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { connection } from "next/server";
import { CartProvider } from "@/cart/cart-context";
import { Brand } from "@/components/brand";
import { ConsentBanner } from "@/components/consent-banner";
import { Header } from "@/components/header";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sale’s FCE",
    template: "%s | Sale’s FCE",
  },
  description: "Regionaler Marktplatz und Lieferdienst für Freyung-Grafenau.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  await connection();

  return (
    <html lang="de">
      <body className="bg-cream text-ink antialiased">
        <ConsentBanner />
        <CartProvider>
          <a
            href="#main-content"
            className="sr-only z-50 rounded-md bg-white p-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2 focus:ring-honey"
          >
            Zum Inhalt springen
          </a>
          <Header />
          <main id="main-content" className="min-h-[70vh]">
            {children}
          </main>
          <footer className="mt-16 bg-brand-950 text-brand-100">
            <div className="container-shell flex flex-col gap-8 py-10 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-md">
                <Brand inverse />
                <p className="mt-5 text-sm leading-6">
                  Deine Heimat. Online bestellt. CO2-neutral geliefert.
                </p>
                <p className="mt-2 text-xs leading-5 text-brand-100">
                  Demo-Shop mit Beispieldaten · noch kein produktiver Verkauf.
                </p>
              </div>
              <nav
                aria-label="Rechtliches"
                className="flex flex-wrap gap-x-5 gap-y-1"
              >
                <Link href="/impressum" className="inline-flex min-h-11 items-center text-sm font-semibold text-white underline-offset-4 hover:underline">Impressum</Link>
                <Link href="/datenschutz" className="inline-flex min-h-11 items-center text-sm font-semibold text-white underline-offset-4 hover:underline">Datenschutz</Link>
                <Link href="/agb" className="inline-flex min-h-11 items-center text-sm font-semibold text-white underline-offset-4 hover:underline">AGB</Link>
                <Link href="/newsletter" className="inline-flex min-h-11 items-center text-sm font-semibold text-white underline-offset-4 hover:underline">Newsletter</Link>
              </nav>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
