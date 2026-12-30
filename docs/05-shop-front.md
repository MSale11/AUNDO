# Shop-Front und Warenkorb

## Routen

| Route | Inhalt |
| --- | --- |
| `/` | Claim, Händler-Entdecken, Gründungspartner-Badges und ausgewählte Produkte |
| `/produkte` | Vollständiges aktives Sortiment mit Händlerfilter über `?haendler=<slug>` |
| `/haendler/[slug]` | Händlerstory, Foto, Badge und Sortiment |
| `/warenkorb` | Artikel mehrerer Händler, Mengen, Gebühren, MBW und Lieferfenster |

Die Katalogrouten sind mit `force-dynamic` als serverseitig zur Laufzeit gerenderte Seiten konfiguriert. Ein Production-Build benötigt dadurch keine Datenbankverbindung.

## Design-System

Das ausdrücklich freigegebene Prototyp-Design ist über gemeinsame Komponenten umgesetzt: `Brand`, `Eyebrow`, `PageHeader`, `HeroIllustration`, `ProductVisual`, `MerchantVisual` und `ProductGrid`. Tailwind enthält die zentralen Markenfarben, Abstände und Schatten. Generische Demo-Bilder werden durch lokale React-SVG-Illustrationen ersetzt; echte Uploads und sonstige hinterlegte Fotos bleiben bevorzugt. Gefilterte Ergebnisse mit zwei Produkten nutzen ein ausbalanciertes Zweispalten-Grid.

Warenkorb und Checkout verwenden dieselben Karten, Buttons und Formularfelder. Die MBW- und Portofrei-Anzeigen nutzen native `progress`-Elemente mit zugänglichem Namen und benötigen keine Inline-Styles, wodurch die produktive CSP strikt bleibt. Mengen-Controls haben mindestens 44 × 44 Pixel. Der Admin-Bereich und die fachliche Berechnung bleiben unverändert.

## Demo-Daten

`prisma/seed.mjs` legt drei deutlich als Demo gekennzeichnete Händler, drei Kategorien, sieben Produkte und die Standardkonfiguration an. Der Seed verwendet Upserts und ist idempotent. Kontaktdaten verwenden die reservierte Domain `.invalid`; der Seed verweist auf lokale SVG-Platzhalter unter `public/images`, die die Design-Komponenten durch eigene Illustrationen ersetzen.

```bash
npm run prisma:seed
```

Der Seed ist ausschließlich für lokale Entwicklung, Tests und CI vorgesehen. Vor einem produktiven Betrieb muss er durch einen freigegebenen Pflegeprozess für echte Händlerdaten ersetzt werden. Vorhandene Konfigurationswerte werden beim erneuten Seeden nicht überschrieben.

## Warenkorb und Gebühren

Der Warenkorb wird im Browser unter dem Schlüssel `sales-fce-cart-v1` in `localStorage` gespeichert. Gespeicherte Daten werden beim Lesen validiert. Die Client-Preise dienen nur der Anzeige; der Checkout in Phase 3 prüft Artikel, aktive Produkte und sämtliche Preise serverseitig erneut. Erst eine bestätigte Retourseite nach `PAID` oder `ACCEPTED` leert den Browser-Warenkorb. Ein statisches Inline-Script löscht den Speicher bereits beim HTML-Parsing; ein Layout-Effekt synchronisiert zusätzlich den React-State. Die Hintergrundentscheidung ist als ADR-018 dokumentiert.

`src/commerce/cart.ts` berechnet reine, testbare Summen:

- Warenwert ist die Summe aus Einzelpreis × Menge über alle Händler.
- Der Mindestbestellwert beträgt standardmäßig 3.000 Cent.
- Bei einem nicht leeren Warenkorb unter 8.000 Cent werden 499 Cent Liefergebühr berechnet.
- Ab 8.000 Cent Warenwert ist die Lieferung portofrei.
- Ein leerer Warenkorb verursacht keine Liefergebühr.
- Auch bei Artikeln mehrerer Händler wird nur eine gebündelte Liefergebühr berechnet.

Der Checkout ist unter `/kasse` mit den in `docs/06-checkout-payments.md` dokumentierten Providern und Sicherheitsregeln verfügbar.

## Cutoff und Lieferfenster

`src/commerce/delivery.ts` bestimmt aus einem beliebigen UTC-Zeitpunkt das nächste Lieferfenster:

- Liefertage sind Dienstag und Freitag.
- Der Cutoff liegt zwei Kalendertage davor, also Sonntag für Dienstag und Mittwoch für Freitag.
- Standard-Cutoff ist 23:59 Uhr, das Lieferfenster 12–20 Uhr.
- Bestellungen genau zum Cutoff werden noch berücksichtigt; danach gilt die nächste Tour.
- Die Umrechnung verwendet `Intl.DateTimeFormat` mit `Europe/Berlin` und niemals einen festen UTC-Offset.

Unit-Tests decken Winterzeit, Sommerzeit, beide Zeitumstellungen, exakte Cutoffs und den unmittelbar folgenden Zeitpunkt ab. Start- und Endstunde sowie die Cutoff-Uhrzeit sind über `DELIVERY_START_HOUR`, `DELIVERY_END_HOUR` und `DELIVERY_CUTOFF_TIME` oder die gleichnamigen Datenbank-Overrides aus dem Admin konfigurierbar. Startseite, Warenkorb und Checkout lesen dieselbe Laufzeitkonfiguration.

## Tests

```bash
npm test
npx playwright install chromium
npm run test:e2e
```

Für E2E wird eine migrierte und geseedete PostgreSQL-Datenbank benötigt. Playwright startet Next.js auf `127.0.0.1:3000`. CI führt Migration, Schema-Diff, Seed und die E2E-Tests für Startseite, Händlerdetail, Filter, Warenkorb über mehrere Händler, Mengenänderung, Persistenz und leeren Warenkorb aus.
