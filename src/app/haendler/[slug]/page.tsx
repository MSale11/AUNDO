import Link from "next/link";
import { notFound } from "next/navigation";
import { Eyebrow } from "@/components/eyebrow";
import { MerchantVisual } from "@/components/merchant-visual";
import { ProductGrid } from "@/components/product-grid";
import {
  getMerchantBySlug,
  listProducts,
  toProductCard,
} from "@/server/catalog";

export const dynamic = "force-dynamic";

type MerchantPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function MerchantPage({ params }: MerchantPageProps) {
  const { slug } = await params;
  const merchant = await getMerchantBySlug(slug);

  if (!merchant) {
    notFound();
  }

  const products = await listProducts(merchant.slug);

  return (
    <div className="container-shell py-10 sm:py-12">
      <Link
        href="/#haendler"
        className="text-link inline-flex min-h-11 items-center text-sm"
      >
        ← Alle Händler
      </Link>
      <section className="card-shell mt-4 grid overflow-hidden lg:grid-cols-2">
        <MerchantVisual
          slug={merchant.slug}
          name={merchant.name}
          photoUrl={merchant.photoUrl}
          className="min-h-64 w-full lg:min-h-96"
        />
        <div className="flex flex-col justify-center p-6 sm:p-8">
          {merchant.isFoundingPartner ? (
            <span className="badge-shell mb-4 self-start">Gründungspartner</span>
          ) : null}
          <Eyebrow>Regionaler Partner</Eyebrow>
          <h1 className="text-4xl font-extrabold tracking-tight text-brand-950">
            {merchant.name}
          </h1>
          <p className="mt-3 text-muted">
            {merchant.postalCode} {merchant.city}
          </p>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-muted">
            {merchant.story}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="badge-green">{merchant.city}</span>
            <span className="badge-green">{products.length} aktive Produkte</span>
          </div>
        </div>
      </section>

      <section
        id="sortiment"
        aria-labelledby="assortment-heading"
        className="mt-12 scroll-mt-32"
      >
        <Eyebrow>Direkt vom Betrieb</Eyebrow>
        <h2 id="assortment-heading" className="text-3xl font-bold text-brand-950">
          Sortiment
        </h2>
        {products.length === 0 ? (
          <p className="card-shell mt-6 p-6">
            Derzeit sind keine aktiven Produkte vorhanden.
          </p>
        ) : (
          <ProductGrid
            products={products.map((product) => toProductCard(product))}
            className="mt-6"
          />
        )}
      </section>
    </div>
  );
}
