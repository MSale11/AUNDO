import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { getRuntimeConfig } from "@/config/runtime";
import { listMerchants, listProducts, toProductCard } from "@/server/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [merchants, products, { delivery }] = await Promise.all([
    listMerchants(),
    listProducts(),
    getRuntimeConfig(),
  ]);
  const cutoffTime = `${String(delivery.cutoffHour).padStart(2, "0")}:${String(delivery.cutoffMinute).padStart(2, "0")}`;

  return (
    <>
      <section className="bg-green-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-green-200">
            Demo-Shop für Freyung-Grafenau
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Deine Heimat. Online bestellt. CO2-neutral geliefert.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-green-100">
            Entdecke Bäckereien, Metzgereien und Hofläden aus der Region und
            bestelle ihre Produkte gebündelt in einem Warenkorb.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/produkte"
              className="inline-flex min-h-11 items-center rounded-full bg-white px-6 py-3 font-semibold text-green-950 hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-green-900"
            >
              Produkte entdecken
            </Link>
            <Link
              href="#haendler"
              className="inline-flex min-h-11 items-center rounded-full border border-green-300 px-6 py-3 font-semibold text-white hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Händler kennenlernen
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12">
        <section id="haendler" aria-labelledby="merchants-heading">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-green-800">
                Händler entdecken
              </p>
              <h2 id="merchants-heading" className="mt-1 text-3xl font-bold">
                Deine Region. Deine Händler.
              </h2>
            </div>
            <Link
              href="/produkte"
              className="font-semibold text-green-900 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
            >
              Gesamtes Sortiment
            </Link>
          </div>
          {merchants.length === 0 ? (
            <p className="mt-6 rounded-2xl bg-white p-6">
              Noch keine aktiven Händler vorhanden.
            </p>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {merchants.map((merchant) => (
                <article
                  key={merchant.id}
                  className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
                >
                  <Image
                    src={merchant.photoUrl ?? "/images/produkt-demo.svg"}
                    alt={`Bild: ${merchant.name}`}
                    width={800}
                    height={500}
                    unoptimized
                    className="aspect-[8/5] w-full object-cover"
                  />
                  <div className="p-5">
                    {merchant.isFoundingPartner ? (
                      <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                        Gründungspartner
                      </span>
                    ) : null}
                    <h3 className="mt-3 text-2xl font-semibold">
                      <Link
                        href={`/haendler/${merchant.slug}`}
                        className="hover:text-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                      >
                        {merchant.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-stone-500">{merchant.city}</p>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-600">
                      {merchant.story}
                    </p>
                    <p className="mt-4 text-sm font-medium text-green-900">
                      {merchant._count.products} aktive Produkte
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="featured-products-heading">
          <h2 id="featured-products-heading" className="text-3xl font-bold">
            Aktuelle Produkte
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={toProductCard(product)} />
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-green-200 bg-green-50 p-6">
          <h2 className="text-2xl font-semibold text-green-950">
            Gebündelte Lieferung
          </h2>
          <p className="mt-2 leading-7 text-green-900">
            Lieferung am Dienstag und Freitag zwischen {delivery.startHour} und {delivery.endHour} Uhr. Der
            Bestellschluss ist Sonntag beziehungsweise Mittwoch um {cutoffTime} Uhr.
            Dein konkretes Lieferfenster siehst du jederzeit im Warenkorb.
          </p>
        </section>
      </div>
    </>
  );
}
