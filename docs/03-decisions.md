# Architektur- und Projektentscheidungen

## ADR-001: Bewährter Next.js-Stack

Phase 1 verwendet Next.js 15.5.31, React 19.3.1, TypeScript 5.9.3, Prisma 6.12.0, Vitest 5.1.2 und Tailwind CSS 3.4.19. Die genauen Versionen sind in `package.json` und `package-lock.json` fixiert. Die Auswahl bevorzugt stabile, weit verbreitete APIs statt neuer Framework-Wechsel.

## ADR-002: Verbindliche Shop-Startwerte

Nach ausdrücklicher Klärung gelten 30 € Mindestbestellwert, 4,99 € Liefergebühr und Portofrei ab 80 €. Diese Werte ersetzen die abweichenden Angaben von 20 € beziehungsweise 50 € in älteren Entwurfsabschnitten.

Die Standardprovision beträgt 15 %, die Untergrenze 12 % und der Treuerabatt einen Prozentpunkt je vollem Jahr. Alle Werte sind über Umgebungsvariablen überschreibbar; das `Config`-Modell ermöglicht später eine Admin-Pflege in der Datenbank.

## ADR-003: Lokale Entwicklung ohne öffentliche Bindung

Compose veröffentlicht Next.js und PostgreSQL ausschließlich über `127.0.0.1`. `.env`-Dateien sind durch `.gitignore` und `.dockerignore` ausgeschlossen. `.env.example` enthält keine produktiven Zugangsdaten.

## ADR-004: Keine zusätzlichen Infrastrukturdienste

Phase 1 enthält eine Anwendung und PostgreSQL. Redis, Kubernetes, Microservices, ein Monorepo und zusätzliche Datenbanken werden nicht eingeführt.

## ADR-005: Begrenzter Phase-1-Umfang

Die Freigabe umfasst Projekt-Setup, Schema, CI, Tests und Dokumentation. Migrationen, Seed-Daten, Shop-Seiten, Checkout und Admin-Seiten sind nicht Bestandteil dieser Umsetzung.

## ADR-006: EU-Betrieb als Architekturgrenze

Die Produktionsplanung bleibt bei Hetzner in Deutschland, mollie und SMTP über mailbox.org. US-Cloud-Dienste, Stripe, PayPal und Shop-Plattformen werden nicht verwendet. Die anonyme Next.js-Telemetry ist für lokale Entwicklung, Docker und CI deaktiviert.

## ADR-007: Dependency-Sicherheit

Die zunächst gewählten Dependency-Versionen wurden nach einem npm-Audit mit bekannten Schwachstellen verworfen. Prisma bleibt mit 6.12.0 auf einer Version ohne die betroffene spätere Config-Abhängigkeit, Vitest verwendet die gepatchte Version 5.1.2. Ein eng begrenztes npm-Override aktualisiert ausschließlich die PostCSS-Abhängigkeit von Next.js auf 8.5.35. Nach der bereinigten Neuinstallation meldet `npm audit --audit-level=high` keine bekannten Schwachstellen.

## ADR-008: Initiale Migration und Datenbankprüfung

Auf den ausdrücklichen Weiter-Auftrag wurde die initiale Migration aus dem freigegebenen Schema generiert und versioniert. Seed-Daten blieben in Phase 1 ausgeschlossen. CI startet ein ephemeres PostgreSQL 16, führt `prisma migrate deploy` aus und gleicht die resultierende Datenbank per Schema-Diff mit `prisma/schema.prisma` ab.

## ADR-009: Demo-Katalog ohne externe Dienste

Phase 2 verwendet einen idempotenten Seed mit klar gekennzeichneten Demo-Händlern und Demo-Produkten. Sämtliche Bilder sind lokale SVG-Platzhalter. Für Katalog und Warenkorb werden keine externen Bild-, Analyse- oder Cloud-Dienste aufgerufen. Der Seed ist nicht für den Produktivbetrieb vorgesehen.

## ADR-010: Reine Warenkorb- und Cutoff-Logik

Gebühren und Lieferfenster werden in separaten reinen Modulen berechnet. Der Warenkorb liegt bis zur Checkout-Phase nur validiert im `localStorage` des Browsers; es wird noch keine Bestellung erzeugt. Die Cutoff-Berechnung nutzt `Europe/Berlin` über `Intl` und wird an Winterzeit, Sommerzeit und beiden Zeitumstellungen getestet. Der exakte Cutoff-Zeitpunkt ist einschließlich, jeder spätere Zeitpunkt gehört zur nächsten Tour.
