import Link from "next/link";
import { Eyebrow } from "@/components/eyebrow";
import { HeroIllustration } from "@/components/hero-illustration";
import { MerchantVisual } from "@/components/merchant-visual";
import { ProductGrid } from "@/components/product-grid";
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
  const featuredProducts = products.slice(0, 3).map((product) => toProductCard(product));

  return (
    <>
      <section>
        <div className="container-shell grid items-center gap-10 py-10 lg:grid-cols-2 lg:py-16">
          <div>
            <Eyebrow>Dein regionaler Marktplatz</Eyebrow>
            <h1
              aria-label="Deine Heimat. Online bestellt. CO2-neutral geliefert."
              className="max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] text-brand-950 sm:text-6xl"
            >
              <span className="block">Deine Heimat.</span>
              <span className="mt-2 block text-brand-700">
                Online bestellt.<br />CO2-neutral geliefert.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
              Frische Produkte von Bäckereien, Metzgereien und Hofläden aus deiner Region – gebündelt bestellt, gemeinsam geliefert und mit kurzer Strecke zu dir nach Hause.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/produkte" className="button-primary px-6 py-3">
                Produkte entdecken <span aria-hidden="true">→</span>
              </Link>
              <Link href="#haendler" className="button-secondary px-6 py-3">
                Händler kennenlernen
              </Link>
            </div>
          </div>
          <div className="relative min-w-0">
            <HeroIllustration />
            <div className="absolute inset-x-5 bottom-5 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 p-4 shadow-soft backdrop-blur-sm">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-brand-100 text-xl text-brand-900" aria-hidden="true">↗</span>
              <div>
                <strong className="block text-sm text-brand-950">Dienstag & Freitag</strong>
                <span className="mt-0.5 block text-xs text-muted">
                  Lieferung zwischen {delivery.startHour} und {delivery.endHour} Uhr
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="container-shell grid gap-3 pb-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-white/60 px-4 py-4 text-center text-sm font-bold text-brand-950">{merchants.length} aktive Regionalpartner</div>
          <div className="rounded-2xl border border-line bg-white/60 px-4 py-4 text-center text-sm font-bold text-brand-950">Eine Bestellung, eine Tour</div>
          <div className="rounded-2xl border border-line bg-white/60 px-4 py-4 text-center text-sm font-bold text-brand-950">Persönlich aus der Region</div>
        </div>
      </section>

      <div className="container-shell space-y-14 py-12">
        <section id="haendler" aria-labelledby="merchants-heading" className="scroll-mt-32">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <Eyebrow>Menschen statt anonymer Ware</Eyebrow>
              <h2 id="merchants-heading" className="text-3xl font-extrabold tracking-tight text-brand-950">
                Deine Händler aus der Nähe
              </h2>
              <p className="mt-3 leading-7 text-muted">
                Lerne die Betriebe kennen, die dein Sortiment mit Handwerk und regionalen Zutaten füllen.
              </p>
            </div>
            <Link href="/produkte" className="text-link inline-flex min-h-11 items-center self-start sm:self-auto">
              Gesamtes Sortiment
            </Link>
          </div>
          {merchants.length === 0 ? (
            <p className="card-shell mt-6 p-6">Noch keine aktiven Händler vorhanden.</p>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {merchants.map((merchant) => (
                <article key={merchant.id} className="card-shell flex flex-col overflow-hidden">
                  <MerchantVisual
                    slug={merchant.slug}
                    name={merchant.name}
                    photoUrl={merchant.photoUrl}
                    className="aspect-[8/5] w-full"
                  />
                  <div className="flex flex-1 flex-col items-start p-5">
                    <div className="min-h-6">
                      {merchant.isFoundingPartner ? (
                        <span className="badge-shell">Gründungspartner</span>
                      ) : null}
                    </div>
                    <h3 className="mt-3 text-xl font-bold text-brand-950">
                      <Link href={`/haendler/${merchant.slug}`} className="rounded-md hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700">
                        {merchant.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-muted">{merchant.city}</p>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">{merchant.story}</p>
                    <div className="mt-auto flex w-full items-center justify-between gap-3 pt-5">
                      <span className="text-xs font-semibold text-muted">{merchant._count.products} aktive Produkte</span>
                      <Link
                        href={`/haendler/${merchant.slug}`}
                        aria-label={`${merchant.name} entdecken`}
                        className="inline-flex min-h-11 items-center text-sm font-bold text-brand-900 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
                      >
                        Entdecken <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="featured-products-heading">
          <Eyebrow>Frisch aus der Region</Eyebrow>
          <h2 id="featured-products-heading" className="text-3xl font-extrabold tracking-tight text-brand-950">
            Aktuelle Produkte
          </h2>
          <ProductGrid products={featuredProducts} className="mt-6" />
        </section>

        <section aria-labelledby="how-title">
          <Eyebrow>Einfach regional einkaufen</Eyebrow>
          <h2 id="how-title" className="text-3xl font-extrabold tracking-tight text-brand-950">So funktioniert’s</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <article className="border-t-2 border-brand-700 bg-white/50 p-6">
              <span className="text-xs font-extrabold tracking-[0.1em] text-brand-700">SCHRITT 01</span>
              <h3 className="mt-4 text-lg font-bold">Lieblingsprodukte auswählen</h3>
              <p className="mt-2 text-sm leading-6 text-muted">Du stellst deinen Warenkorb aus Produkten mehrerer Händler zusammen.</p>
            </article>
            <article className="border-t-2 border-brand-700 bg-white/50 p-6">
              <span className="text-xs font-extrabold tracking-[0.1em] text-brand-700">SCHRITT 02</span>
              <h3 className="mt-4 text-lg font-bold">Gemeinsam bestellen</h3>
              <p className="mt-2 text-sm leading-6 text-muted">Wir bündeln die Bestellungen bis zum Cutoff und stimmen sie mit den Betrieben ab.</p>
            </article>
            <article className="border-t-2 border-brand-700 bg-white/50 p-6">
              <span className="text-xs font-extrabold tracking-[0.1em] text-brand-700">SCHRITT 03</span>
              <h3 className="mt-4 text-lg font-bold">An einer Tour empfangen</h3>
              <p className="mt-2 text-sm leading-6 text-muted">Deine Lieferung kommt gebündelt am Dienstag oder Freitag zu dir.</p>
            </article>
          </div>
        </section>

        <section className="grid gap-7 rounded-[2rem] bg-brand-950 p-7 text-brand-100 sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <Eyebrow inverse>Gut für die Region</Eyebrow>
            <h2 className="text-3xl font-extrabold tracking-tight text-white">Weniger Einzelfahrten. Mehr Zusammenhalt.</h2>
            <p className="mt-4 max-w-3xl leading-7">
              Lieferung am Dienstag und Freitag zwischen {delivery.startHour} und {delivery.endHour} Uhr. Bestellschluss ist Sonntag beziehungsweise Mittwoch um {cutoffTime} Uhr. Dein konkretes Lieferfenster siehst du jederzeit im Warenkorb.
            </p>
          </div>
          <div className="rounded-2xl border border-white/20 px-6 py-5 text-center text-white">
            <strong className="block text-xl">Di & Fr</strong>
            <span className="mt-1 block text-sm">{delivery.startHour}–{delivery.endHour} Uhr</span>
          </div>
        </section>
      </div>
    </>
  );
}
