import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { ProductGrid } from "@/components/product-grid";
import { listMerchants, listProducts, toProductCard } from "@/server/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produkte",
  description: "Regionale Produkte mehrerer Händler in einem Sortiment.",
};

type ProductsPageProps = {
  searchParams: Promise<{ haendler?: string | string[] }>;
};

const filterClass =
  "inline-flex min-h-11 items-center rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-muted transition-colors hover:border-brand-700 hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-honey aria-current:border-brand-900 aria-current:bg-brand-900 aria-current:text-white";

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
    <div className="container-shell py-10 sm:py-12">
      <PageHeader
        eyebrow="Frisch aus der Region"
        title={selectedMerchant ? `Produkte von ${selectedMerchant.name}` : "Alle Produkte"}
        description="Wähle Produkte mehrerer Händler und lege sie gemeinsam in deinen Warenkorb."
      />

      <nav
        aria-label="Nach Händler filtern"
        className="mb-8 flex flex-wrap gap-2"
      >
        <Link
          href="/produkte"
          aria-current={!selectedSlug ? "page" : undefined}
          className={filterClass}
        >
          Alle Produkte
        </Link>
        {merchants.map((merchant) => (
          <Link
            key={merchant.id}
            href={`/produkte?haendler=${encodeURIComponent(merchant.slug)}`}
            aria-current={selectedSlug === merchant.slug ? "page" : undefined}
            className={filterClass}
          >
            {merchant.name}
          </Link>
        ))}
      </nav>

      {products.length === 0 ? (
        <section className="card-shell p-6">
          <h2 className="text-xl font-semibold">Keine Produkte gefunden</h2>
          <p className="mt-2 text-muted">
            Für diese Auswahl sind derzeit keine aktiven Produkte vorhanden.
          </p>
          <Link href="/produkte" className="text-link mt-4 inline-block">
            Alle Produkte anzeigen
          </Link>
        </section>
      ) : (
        <ProductGrid products={products.map((product) => toProductCard(product))} />
      )}
    </div>
  );
}
