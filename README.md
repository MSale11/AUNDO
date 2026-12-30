# Sale’s FCE

Regionaler Marktplatz und Lieferdienst für Freyung-Grafenau.

Dieses Repository enthält die Eigenentwicklung von **Sale’s FCE – Future Circular Economy** mit Next.js, TypeScript, Prisma und PostgreSQL.

## Aktueller Stand

Phase 1 bis Phase 5 sind umgesetzt: Projektgrundlage, Datenmodell und Migrationen, Demo-Katalog, responsive Shop-Seiten, Warenkorb, Checkout mit serverseitiger Preisprüfung, Karte und Klarna über austauschbare Provider, idempotente Webhooks, E-Mail-Outbox, ein geschütztes Admin-Backend mit Katalogpflege, Laufzeitkonfiguration, Kommissionierlisten und Händlerabrechnung sowie Rechtstext-Vorlagen, blockierende Consent-Auswahl, Newsletter-Double-Opt-in, Nonce-CSP, Security Header und Rate-Limits. Phase 6 ergänzt das reproduzierbare Deployment-Paket mit Produktions-Images, getrennten Staging-/Production-Services, Caddy, CI/CD, Backup/Restore und Uptime Kuma. Phase 7 enthält Testwochen- und Launch-Checklisten sowie zusätzliche Regressionstests für Multi-Händler-Kauf, Grenzwerte, Idempotenz und Mobile. Die echte Hetzner-Inbetriebnahme, manuelle Testwoche, anwaltliche Rechtstextprüfung, echte Mollie-/SMTP-Abnahme und finale Launch-Freigabe sind noch offen; der aktuelle Launch-Status ist NO-GO.

## Design

Die Shop-Oberfläche verwendet das ausdrücklich freigegebene Design aus dem klickbaren Prototyp als gemeinsames React-/Tailwind-Design-System. Dazu gehören die Markenfarben, das Blatt-Logo, die Hero-Illustration, Händler- und Produktkarten sowie die Fortschrittsanzeigen in Warenkorb und Checkout. Generische Demo-Bilder werden durch lokale React-SVG-Illustrationen ersetzt; echte Produkt- und Händlerfotos bleiben bevorzugt. Der Admin-Bereich und die fachliche Geschäftslogik sind davon nicht betroffen.

## Stack

- Next.js 15 mit App Router und React 19
- TypeScript und Tailwind CSS
- Prisma 6 mit PostgreSQL 16
- Better Auth für den geschlossenen Admin-Login
- `mollie-api-typescript` und Nodemailer mit austauschbaren Test-Providern
- Vitest und Playwright
- Docker Compose für lokale Entwicklung und getrennte Produktionsumgebungen
- Caddy für automatisches HTTPS und Uptime Kuma für Monitoring
- GitHub Actions für Audit, Workflow-Lint, Migration, Typecheck, Build, Unit-, E2E- und Deployment-Tests

## Schnellstart

Voraussetzungen: Node.js 22.12 oder neuer aus der 22er-Linie, npm sowie Docker mit Compose-Plugin.

```bash
cp .env.example .env
npm ci
npm run prisma:generate
npm run prisma:validate
docker compose up --build -d
docker compose exec app npx prisma migrate deploy
docker compose exec app npm run prisma:seed
```

Vor dem Start in `.env` den Platzhalter `change-me` bei `POSTGRES_PASSWORD` und `DATABASE_URL` durch dasselbe lokale Entwicklungspasswort ersetzen. Außerdem `BETTER_AUTH_SECRET` mit einem eigenen langen Zufallswert sowie `ADMIN_EMAIL` und ein starkes `ADMIN_PASSWORD` setzen; der Seed provisioniert daraus den Admin. Compose überschreibt den Datenbank-Host für den App-Container automatisch durch den Servicenamen `postgres`.

Die Ports sind ausschließlich an `127.0.0.1` gebunden. Der Demo-Shop ist unter `http://127.0.0.1:3000`, der Admin unter `http://127.0.0.1:3000/admin/login` erreichbar. Die Beispieldaten sind keine echten Händler oder Produkte.

## Prüfung

```bash
go run github.com/rhysd/actionlint/cmd/actionlint@v1.7.12 -no-color .github/workflows/*.yml
npm run lint
npm run typecheck
npm run build
npm test
npm run prisma:validate
npm audit --audit-level=high
```

Für E2E-Tests werden eine migrierte und geseedete Datenbank sowie Chromium benötigt:

```bash
npx playwright install chromium
set -a
. ./.env
set +a
npm run test:e2e
```

## Fachliche Startwerte

| Einstellung | Wert |
| --- | --- |
| Mindestbestellwert | 30 € |
| Liefergebühr | 4,99 € |
| Portofrei ab | 80 € |
| Standardprovision | 15 % |
| Provisionsuntergrenze | 12 % |
| Treuerabatt | 1 Prozentpunkt je vollem Jahr |
| Lieferung | Dienstag und Freitag, 12–20 Uhr |
| Bestell-Cutoff | Sonntag beziehungsweise Mittwoch, 23:59 Uhr in Europe/Berlin |

Die Werte können über die in `.env.example` dokumentierten Umgebungsvariablen oder im Admin unter `/admin/einstellungen` geändert werden. Datenbankwerte haben Vorrang; Details stehen in [Admin, Kommissionierung und Abrechnung](docs/07-admin.md).

## Dokumentation

- [Setup](docs/01-setup.md)
- [Datenmodell](docs/02-data-model.md)
- [Entscheidungen](docs/03-decisions.md)
- [Arbeitsprozesse](docs/04-processes.md)
- [Shop-Front und Warenkorb](docs/05-shop-front.md)
- [Checkout, Zahlungen und Bestellbestätigung](docs/06-checkout-payments.md)
- [Admin, Kommissionierung und Abrechnung](docs/07-admin.md)
- [Recht, Datenschutz und Security](docs/08-recht-datenschutz.md)
- [Betrieb, Deployment, Backup und Monitoring](docs/09-betrieb.md)
- [Testwoche und Smoke-Test-Protokoll](docs/10-testwoche.md)
- [Launch-Checkliste und Go/No-Go](docs/11-launch.md)
- [Backlog](docs/backlog.md)
