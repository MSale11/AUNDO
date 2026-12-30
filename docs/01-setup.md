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
| `APP_URL` | Öffentliche Basis-URL der Anwendung; lokal `http://127.0.0.1:3000` |
| `TRUSTED_PROXIES` | Kommagetrennte vertrauenswürdige Proxy-IPs/CIDR-Bereiche für Client-IP und Rate-Limits; standardmäßig `127.0.0.1` |
| `BETTER_AUTH_SECRET` | Eigener langer Zufallswert für Better Auth |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Gemeinsam zu setzende Zugangsdaten für den vom Seed provisionierten Admin |
| `ADMIN_NAME` | Optionaler Anzeigename des Admin-Kontos |
| `UPLOAD_DIR` | Persistenter Pfad für Produktbilder, standardmäßig `.data/uploads` |
| `MOCK_MAIL_OUTBOX_PATH` | Optionale lokale JSONL-Outbox für Mail-Mocks; enthält schützenswerte Nachrichten und Tokens, nie produktiv verwenden |
| `SHOP_MINIMUM_ORDER_VALUE_CENTS` | Mindestbestellwert in Cent |
| `SHOP_DELIVERY_FEE_CENTS` | Liefergebühr in Cent |
| `SHOP_FREE_DELIVERY_FROM_CENTS` | Portofrei-Grenze in Cent |
| `SHOP_CURRENCY` | ISO-Währungscode mit drei Buchstaben |
| `COMMISSION_STANDARD_PERCENT` | Standardprovision in Prozent |
| `COMMISSION_MINIMUM_PERCENT` | Untergrenze der Provision in Prozent |
| `COMMISSION_LOYALTY_DISCOUNT_PER_FULL_YEAR` | Treuerabatt je vollem Jahr |
| `DELIVERY_START_HOUR` | Beginn des Lieferfensters als Stunde |
| `DELIVERY_END_HOUR` | Ende des Lieferfensters als Stunde |
| `DELIVERY_CUTOFF_TIME` | Bestell-Cutoff im Format `HH:MM` in Europe/Berlin |

Für die lokale Entwicklung in `.env` bei `POSTGRES_PASSWORD` und `DATABASE_URL` denselben Wert statt `change-me` einsetzen. Vor dem Seed außerdem `BETTER_AUTH_SECRET`, `ADMIN_EMAIL` und `ADMIN_PASSWORD` setzen. Die öffentliche Registrierung ist deaktiviert; der Admin-Login liegt unter `/admin/login`.

## Installation ohne Docker

```bash
npm ci
npm run prisma:generate
npm run prisma:validate
npm run lint
npm run typecheck
npm run build
npm test
```

## Lokale Docker-Umgebung

```bash
docker compose up --build -d
docker compose exec app npx prisma migrate deploy
docker compose exec app npm run prisma:seed
```

Die Dienste sind über folgende Loopback-Adressen erreichbar:

- Next.js: `http://127.0.0.1:3000`
- Admin-Login: `http://127.0.0.1:3000/admin/login`
- PostgreSQL: `127.0.0.1:5432`

Der App-Container erhält seine `DATABASE_URL` aus Compose und verwendet den Hostnamen `postgres`. Die `.env`-Datei bleibt für Prozesse auf dem Host maßgeblich. Die Umgebung wird mit `docker compose down` gestoppt.

Die Migrationen erzeugen die Datenbanktabellen einschließlich Better Auth. Der idempotente Seed ergänzt Demo-Händler, Demo-Produkte, Standardwerte und optional den konfigurierten Admin, sodass die Shop-Seiten lokal Inhalte anzeigen. Vorhandene Shop-Konfiguration wird nicht überschrieben.

## Tests

```bash
npm test
npm run test:watch
```

Für E2E-Tests muss PostgreSQL migriert und geseedet sein. Playwright startet die Anwendung selbst auf dem Loopback-Port 3000:

```bash
npx playwright install chromium
set -a
. ./.env
set +a
npm run test:e2e
```

Das Exportieren der `.env` stellt sicher, dass Testrunner und App dieselben Admin-Zugangsdaten verwenden. Die E2E-Tests laufen mit einem Worker, weil sie sich eine Datenbank teilen. Admin-Tests stellen die Standardkonfiguration nach jedem Test wieder her.

## Datenbankschema

Das Schema liegt in `prisma/schema.prisma`. Die versionierten Migrationen liegen in `prisma/migrations`; Phase 4 ergänzt unter anderem `20261229173517_admin_auth` für Better Auth.

Auf einer leeren lokalen Datenbank werden die versionierten Migrationen mit `npm run prisma:migrate:deploy` angewendet. Weitere Schemaänderungen werden erst nach Freigabe mit `npx prisma migrate dev` erzeugt und versioniert. CI prüft bei jedem Push die Migration und einen anschließenden Schema-Diff gegen ephemeres PostgreSQL.

Der Demo-Seed wird mit `npm run prisma:seed` ausgeführt und verwendet ausschließlich Upserts. Er ist nicht für Produktivdaten vorgesehen.

## Zahlung und E-Mail

Die mitgelieferte `.env.example` verwendet `PAYMENT_PROVIDER=mock` und `MAIL_TRANSPORT=mock`, sodass der vollständige Kaufprozess lokal und in CI ohne echte Zugangsdaten testebar ist. `APP_URL` zeigt dabei auf `http://127.0.0.1:3000`.

Für echte Zahlungen und SMTP sind `PAYMENT_PROVIDER=mollie`, `MAIL_TRANSPORT=smtp`, `ALLOW_MOCK_SERVICES=false` sowie die in `.env.example` bezeichneten Zugangsdaten zu setzen. Voraussetzungen, Webhook-Anforderungen und die externe Abnahme stehen in [Checkout, Zahlungen und Bestellbestätigung](06-checkout-payments.md). Newsletter-Double-Opt-in, die schützenswerte Mock-Outbox, `TRUSTED_PROXIES` und die Rate-Limits sind in [Recht, Datenschutz und Security](08-recht-datenschutz.md) dokumentiert. Secrets werden niemals committed oder im Chat geteilt. Die Produktions-Env-Vorlagen `.env.deploy.example`, `.env.production.example` und `.env.staging.example` sowie der vollständige Server-Ablauf stehen in [Betrieb, Deployment, Backup und Monitoring](09-betrieb.md).
