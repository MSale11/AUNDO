# Setup

## Voraussetzungen

- Node.js 22.12 oder neuer aus der 22er-Linie
- npm 10 oder neuer
- Docker mit Compose-Plugin
- Git

## Umgebungsvariablen

```bash
cp .env.example .env
```

`.env` ist von Git und Docker-Images ausgeschlossen. Niemals echte Zugangsdaten committen.

| Variable | Bedeutung |
| --- | --- |
| `NEXT_TELEMETRY_DISABLED` | Deaktiviert die anonyme Next.js-Telemetry mit `1` |
| `DATABASE_URL` | PostgreSQL-Verbindung für Prozesse auf dem Host |
| `POSTGRES_PASSWORD` | Lokales Passwort für den PostgreSQL-Container |
| `SHOP_MINIMUM_ORDER_VALUE_CENTS` | Mindestbestellwert in Cent |
| `SHOP_DELIVERY_FEE_CENTS` | Liefergebühr in Cent |
| `SHOP_FREE_DELIVERY_FROM_CENTS` | Portofrei-Grenze in Cent |
| `SHOP_CURRENCY` | ISO-Währungscode mit drei Buchstaben |
| `COMMISSION_STANDARD_PERCENT` | Standardprovision in Prozent |
| `COMMISSION_MINIMUM_PERCENT` | Untergrenze der Provision in Prozent |
| `COMMISSION_LOYALTY_DISCOUNT_PER_FULL_YEAR` | Treuerabatt je vollem Jahr |

Für die lokale Entwicklung in `.env` bei `POSTGRES_PASSWORD` und `DATABASE_URL` denselben Wert statt `change-me` einsetzen.

## Installation ohne Docker

```bash
npm ci
npm run prisma:generate
npm run prisma:validate
npm run lint
npm run typecheck
npm test
```

## Lokale Docker-Umgebung

```bash
docker compose up --build
docker compose down
```

Die Dienste sind über folgende Loopback-Adressen erreichbar:

- Next.js: `http://127.0.0.1:3000`
- PostgreSQL: `127.0.0.1:5432`

Der App-Container erhält seine `DATABASE_URL` aus Compose und verwendet den Hostnamen `postgres`. Die `.env`-Datei bleibt für Prozesse auf dem Host maßgeblich.

In Phase 1 sind noch keine Seiten und Migrationen vorhanden. Der Start der Umgebung erzeugt daher noch keine Storefront und keine Datenbanktabellen.

## Tests

```bash
npm test
npm run test:watch
```

Für spätere E2E-Tests:

```bash
npx playwright install chromium
npm run test:e2e
```

Der E2E-Befehl ist erst nach dem Anlegen der ersten Seiten und Tests Bestandteil der Prüfung.

## Datenbankschema

Das Schema liegt in `prisma/schema.prisma`. Nach einer ausdrücklichen Freigabe werden Migrationen mit Prisma Migrate erzeugt und versioniert. In Phase 1 wird kein Migrationsbefehl ausgeführt.
