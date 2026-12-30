import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { listMerchants, listProducts, toProductCard } from "@/server/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produkte",
  description: "Regionale Produkte mehrerer Händler in einem Sortiment.",
};

type ProductsPageProps = {
  searchParams: Promise<{ haendler?: string | string[] }>;
};

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const { haendler } = await searchParams;
  const selectedSlug = Array.isArray(haendler) ? haendler[0] : haendler;
  const [merchants, products] = await Promise.all([
    listMerchants(),
    listProducts(selectedSlug),
  ]);
  const selectedMerchant = merchants.find(
    (merchant) => merchant.slug === selectedSlug,
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-green-800">
        Regionales Sortiment
      </p>
      <h1 className="mt-2 text-4xl font-bold">
        {selectedMerchant
          ? `Produkte von ${selectedMerchant.name}`
          : "Alle Produkte"}
      </h1>
      <p className="mt-3 max-w-2xl leading-7 text-stone-600">
        Wähle Produkte mehrerer Händler und lege sie gemeinsam in den
        Warenkorb.
      </p>

      <nav
        aria-label="Nach Händler filtern"
        className="mt-6 flex flex-wrap gap-2"
      >
        <Link
          href="/produkte"
          aria-current={!selectedSlug ? "page" : undefined}
          className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:border-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 aria-current:border-green-800 aria-current:bg-green-800 aria-current:text-white"
        >
          Alle Produkte
        </Link>
        {merchants.map((merchant) => (
          <Link
            key={merchant.id}
            href={`/produkte?haendler=${encodeURIComponent(merchant.slug)}`}
            aria-current={selectedSlug === merchant.slug ? "page" : undefined}
            className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:border-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 aria-current:border-green-800 aria-current:bg-green-800 aria-current:text-white"
          >
            {merchant.name}
          </Link>
        ))}
      </nav>

      {products.length === 0 ? (
        <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="text-xl font-semibold">Keine Produkte gefunden</h2>
          <p className="mt-2 text-stone-600">
            Für diese Auswahl sind derzeit keine aktiven Produkte vorhanden.
          </p>
          <Link
            href="/produkte"
            className="mt-4 inline-block font-semibold text-green-900 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
          >
            Alle Produkte anzeigen
          </Link>
        </section>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={toProductCard(product)} />
          ))}
        </div>
      )}
    </div>
  );
}
