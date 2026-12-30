import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "@/cart/cart-context";
import { Header } from "@/components/header";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sale’s FCE",
    template: "%s | Sale’s FCE",
  },
  description: "Regionaler Marktplatz und Lieferdienst für Freyung-Grafenau.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="de">
      <body className="bg-stone-50 text-stone-900 antialiased">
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
              <p>Sale’s FCE · Lieferung gebündelt am Dienstag und Freitag, 12–20 Uhr.</p>
              <p className="mt-1">Demo-Shop mit Beispieldaten · noch kein produktiver Verkauf.</p>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
