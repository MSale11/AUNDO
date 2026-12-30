# Arbeitsprozesse

## Freigabe und Umfang

1. Vor jedem Feature einen kurzen Plan mit drei bis fünf Punkten vorlegen.
2. Auf das ausdrückliche OK warten.
3. Nur den freigegebenen Umfang umsetzen.
4. Neue Ideen in `docs/backlog.md` sammeln statt sie still einzubauen.

## Branches und Commits

- Pro Aufgabe einen eigenen Task-Branch verwenden.
- Kleine, fokussierte Commits nach Conventional Commits erstellen.
- `main` nicht direkt verändern.
- Vor jedem Commit `git status --short` prüfen und nur aufgabenbezogene Dateien stagen.
- Niemals mit `git add -A` oder `git add .` arbeiten.

## Verification

Vor einem Push mindestens ausführen:

```bash
npm audit --audit-level=high
go run github.com/rhysd/actionlint/cmd/actionlint@v1.7.12 -no-color .github/workflows/*.yml
npm run prisma:validate
npm run lint
npm run typecheck
npm run build
npm test
```

Gegen eine verfügbare lokale PostgreSQL-Datenbank wird zusätzlich `npm run prisma:migrate:deploy` ausgeführt.

Geschäftslogik erhält Unit-Tests. Shop, Warenkorb, Kaufprozess, Admin, Consent, Newsletter und Security haben Playwright-E2E-Tests. CI führt bei jedem Push und Pull Request Dependency-Audit, Prisma-Validierung, Migration, Schema-Diff und Demo-Seed gegen ephemeres PostgreSQL sowie Lint, Typecheck, Build, Unit- und E2E-Tests mit Payment- und Mail-Mocks aus. Ein anschließender Deployment-Job validiert Compose und Caddy, startet das Produktionsimage mit Migration und Admin ohne Demo-Daten und prüft Backup, Retention und Restore mit Wegwerf-Zielen. Die Mail-Mock-Outbox liegt in CI unter `/tmp/sales-fce-mock-mail.jsonl` und wird für den Newsletter-Bestätigungslink gelesen. E2E-Tests verwenden einen Worker, weil sie sich eine Datenbank teilen; Admin-Tests stellen die Konfiguration nach jedem Test wieder her. Rate-Limit-Tests verwenden eigene Dokumentations-IPs, damit sie keine normalen Abläufe blockieren. Echte Mollie- und SMTP-Abnahme ist ein separater manueller Schritt nach `docs/06-checkout-payments.md`; Rechtstext- und Security-Abnahme stehen in `docs/08-recht-datenschutz.md`. Die manuelle und automatisierte Testwoche wird in `docs/10-testwoche.md` protokolliert, verbindliche Launch-Gates und der aktuelle NO-GO-Status in `docs/11-launch.md`.

## Secrets

- Ausschließlich `.env.example` mit Platzhaltern versionieren.
- `.env` und echte Zugangsdaten niemals committen, protokollieren oder in Images kopieren.
- Vor dem Commit Diff und Dateiliste auf Secrets prüfen.

## Dokumentation

Setup, Datenmodell, Prozesse und Entscheidungen werden parallel zum Code aktualisiert. Ziel ist, dass der Projektverlauf auch ohne den ursprünglichen Coding-Agenten reproduziert werden kann.

## Change Requests

Nach einem erfolgreichen Push wird ein Draft-Pull-Request mit Summary und Verification geöffnet. CI-Ergebnisse und offene Prüfschritte werden im Pull Request beziehungsweise in der Übergabe ausgewiesen.
