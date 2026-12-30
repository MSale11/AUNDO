# Sale’s FCE

Regionaler Marktplatz und Lieferdienst für Freyung-Grafenau.

Dieses Repository enthält die Eigenentwicklung von **Sale’s FCE – Future Circular Economy** mit Next.js, TypeScript, Prisma und PostgreSQL.

## Aktueller Stand

Phase 1 stellt die Projektgrundlage, die lokale Docker-Umgebung, das freigegebene Datenmodell mit initialer Migration, Unit-Tests, CI und die Projektdokumentation bereit. Seed-Daten, Shop-Seiten, Checkout und Admin-Funktionen sind noch nicht umgesetzt.

## Stack

- Next.js 15 mit App Router und React 19
- TypeScript und Tailwind CSS
- Prisma 6 mit PostgreSQL 16
- Vitest und Playwright
- Docker Compose für die lokale Entwicklung
- GitHub Actions für Lint, Typecheck, Prisma-Validierung und Unit-Tests

## Schnellstart

Voraussetzungen: Node.js 22.12 oder neuer aus der 22er-Linie, npm sowie Docker mit Compose-Plugin.

```bash
cp .env.example .env
npm ci
npm run prisma:generate
npm run prisma:validate
docker compose up --build -d
docker compose exec app npx prisma migrate deploy
```

Vor dem Start in `.env` den Platzhalter `change-me` bei `POSTGRES_PASSWORD` und `DATABASE_URL` durch dasselbe lokale Entwicklungspasswort ersetzen. Compose überschreibt den Datenbank-Host für den App-Container automatisch durch den Servicenamen `postgres`.

Die Ports sind ausschließlich an `127.0.0.1` gebunden. Da in Phase 1 noch keine Shop-Seiten existieren, ist noch keine Storefront verfügbar.

## Prüfung

```bash
npm run lint
npm run typecheck
npm run build
npm test
npm run prisma:validate
npm audit --audit-level=high
```

Playwright ist konfiguriert. E2E-Tests werden mit dem Bestellfluss in einer späteren Phase ergänzt.

## Fachliche Startwerte

| Einstellung | Wert |
| --- | --- |
| Mindestbestellwert | 30 € |
| Liefergebühr | 4,99 € |
| Portofrei ab | 80 € |
| Standardprovision | 15 % |
| Provisionsuntergrenze | 12 % |
| Treuerabatt | 1 Prozentpunkt je vollem Jahr |

Die Werte können über die in `.env.example` dokumentierten Umgebungsvariablen überschrieben werden.

## Dokumentation

- [Setup](docs/01-setup.md)
- [Datenmodell](docs/02-data-model.md)
- [Entscheidungen](docs/03-decisions.md)
- [Arbeitsprozesse](docs/04-processes.md)
- [Backlog](docs/backlog.md)
