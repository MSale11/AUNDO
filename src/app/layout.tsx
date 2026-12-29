import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { connection } from "next/server";
import { CartProvider } from "@/cart/cart-context";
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
      <body className="bg-stone-50 text-stone-900 antialiased">
        <ConsentBanner />
        <CartProvider>
          <a
            href="#main-content"
            className="sr-only z-50 rounded-md bg-white p-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Zum Inhalt springen
          </a>
          <Header />
          <main id="main-content" className="min-h-[70vh]">
            {children}
          </main>
          <footer className="mt-12 border-t border-stone-200 bg-white">
            <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-stone-600">
              <p>Sale’s FCE · Lieferung gebündelt am Dienstag und Freitag.</p>
              <p className="mt-1">Demo-Shop mit Beispieldaten · noch kein produktiver Verkauf.</p>
              <nav aria-label="Rechtliches" className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                <Link href="/impressum" className="font-semibold text-green-900 underline">Impressum</Link>
                <Link href="/datenschutz" className="font-semibold text-green-900 underline">Datenschutz</Link>
                <Link href="/agb" className="font-semibold text-green-900 underline">AGB</Link>
                <Link href="/newsletter" className="font-semibold text-green-900 underline">Newsletter</Link>
              </nav>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
