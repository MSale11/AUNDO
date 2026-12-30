import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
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
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link
        href="/#haendler"
        className="text-sm font-semibold text-green-900 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
      >
        ← Alle Händler
      </Link>
      <section className="mt-6 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <Image
          src={merchant.photoUrl ?? "/images/produkt-demo.svg"}
          alt={`Bild: ${merchant.name}`}
          width={800}
          height={500}
          unoptimized
          className="max-h-96 w-full object-cover"
        />
        <div className="p-6 sm:p-8">
          {merchant.isFoundingPartner ? (
            <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              Gründungspartner
            </span>
          ) : null}
          <h1 className="mt-3 text-4xl font-bold">{merchant.name}</h1>
          <p className="mt-2 text-stone-500">
            {merchant.postalCode} {merchant.city}
          </p>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-stone-700">
            {merchant.story}
          </p>
        </div>
      </section>

      <section id="sortiment" aria-labelledby="assortment-heading" className="mt-12">
        <h2 id="assortment-heading" className="text-3xl font-bold">
          Sortiment
        </h2>
        {products.length === 0 ? (
          <p className="mt-6 rounded-2xl bg-white p-6">
            Derzeit sind keine aktiven Produkte vorhanden.
          </p>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={toProductCard(product)} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
