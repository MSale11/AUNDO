# Architektur- und Projektentscheidungen

## ADR-001: Bewährter Next.js-Stack

Phase 1 verwendet Next.js 15.5.31, React 19.3.1, TypeScript 5.9.3, Prisma 6.12.0, Vitest 5.1.2 und Tailwind CSS 3.4.19. Die genauen Versionen sind in `package.json` und `package-lock.json` fixiert. Die Auswahl bevorzugt stabile, weit verbreitete APIs statt neuer Framework-Wechsel.

## ADR-002: Verbindliche Shop-Startwerte

Nach ausdrücklicher Klärung gelten 30 € Mindestbestellwert, 4,99 € Liefergebühr und Portofrei ab 80 €. Diese Werte ersetzen die abweichenden Angaben von 20 € beziehungsweise 50 € in älteren Entwurfsabschnitten.

Die Standardprovision beträgt 15 %, die Untergrenze 12 % und der Treuerabatt einen Prozentpunkt je vollem Jahr. Alle Werte sind über Umgebungsvariablen oder die Admin-Pflege in der Datenbank änderbar; bekannte Datenbank-Overrides haben Vorrang.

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

## ADR-011: Aktuelles Mollie-SDK und begrenzte Zahlarten

Phase 3 verwendet `mollie-api-typescript` statt des als veraltet markierten Legacy-Clients. Freigegeben sind Kreditkarte und Klarna. SEPA-Lastschrift wird wegen des zusätzlichen Mandats- und Erstautorisierungsflows nicht stillschweigend als einfache Einmalzahlung implementiert, sondern bleibt separat zu entscheiden.

## ADR-012: Serverseitige Bestell- und Zahlungsintegrität

Der Server berechnet alle Preise neu und vergibt einen UUID-Checkout-Schlüssel mit Fingerprint. Webhooks rufen die Zahlung beim Provider ab und prüfen Bestellzuordnung, Betrag und Währung. Der E-Mail-Versand verwendet einen unique Outbox-Eintrag je Bestellung und ein Claim-Update gegen parallele Duplikate. Mocks sind nur für Entwicklung und CI vorgesehen und benötigen in Produktion eine zusätzliche ausdrückliche Freigabe.

## ADR-013: Klarna-Autorisierung ist nicht Capture

Ein Klarna-Status `authorized` wird als `ACCEPTED` gespeichert und bestätigt die Bestellung, löst aber noch keine Capturierung des Geldbetrags aus. Vor Live-Gang ist ein Capture-Prozess bei Auslieferung inklusive Fehlerfällen Pflicht. Die externe Mollie- und SMTP-Abnahme bleibt von Zugangsdaten und einer öffentlich erreichbaren HTTPS-Umgebung abhängig.

## ADR-014: Geschlossener Admin-Login mit Better Auth

Phase 4 verwendet Better Auth 1.7.32 mit Prisma und E-Mail/Passwort. Die öffentliche Registrierung ist deaktiviert. Der Seed provisioniert den Admin aus zusammen zu setzenden Umgebungswerten und hasht das Passwort mit Better Auth. Dashboard-Seiten, Server Actions und Export-Routen prüfen die Admin-Rolle serverseitig.

## ADR-015: Datenbankkonfiguration mit Vorrang

Die zehn bekannten `Config`-Einträge überschreiben ihre Umgebungsvariablen zur Laufzeit. Shop, Checkout, Startseite und Abrechnung verwenden dieselbe Auflösung. Der Seed überschreibt vorhandene Werte nicht; ein Admin-Reset entfernt nur die bekannten Overrides. Die Standardprovision ist Vorgabewert für neue Händler, während bestehende Händler ihren eigenen Satz behalten.

## ADR-016: Lokale, validierte Produkt-Uploads

Produktbilder werden nicht in einem US-Dienst abgelegt. Zulässig sind JPEG, PNG und WebP bis 5 MiB mit passender Dateisignatur und UUID-Dateinamen. Die Auslieferung erfolgt aus `UPLOAD_DIR` über die Anwendung mit `nosniff`. `.data` ist von Git und Docker-Images ausgeschlossen; für Produktion sind persistentes Volume und Backup erforderlich.

## ADR-017: Kommissionierung und Paid-only-Abrechnung

Kommissionierlisten berücksichtigen `PAID` und `ACCEPTED`. Die monatliche Händlerabrechnung berücksichtigt nach ausdrücklicher Gründerentscheidung ausschließlich `PAID` nach Lieferdatum. Der Umsatz ist der Brutto-Warenwert der Positions-Snapshots ohne Liefergebühr. Die 0-%-Testphase umfasst Startmonat und zwei Folgemonate. Danach gelten Händlersatz abzüglich Treuerabatt und die konfigurierte Untergrenze; gerundet wird kaufmännisch auf Cent. Nur `DRAFT`-Abrechnungen dürfen erneut exportiert werden.

## ADR-018: Deterministische Warenkorbleerung nach Zahlung

Die bestätigte Retourseite enthält ein statisches Inline-Script, das `sales-fce-cart-v1` bereits während des HTML-Parsings entfernt. Ein Layout-Effekt synchronisiert zusätzlich React-State und localStorage für clientseitige Navigationen. Das zuvor verwendete `next/script` mit `beforeInteractive` erzeugte nur einen Loader-Eintrag und verhinderte den Race bei schneller Weiternavigation nicht zuverlässig. Die CSP-Härtung in Phase 5 muss das statische Script über Nonce oder Hash berücksichtigen.

## ADR-019: Request-Nonce für die produktive CSP

Phase 5 erzeugt pro Request eine kryptografische Nonce in der Middleware und rendert das Root-Layout dynamisch. Next.js-Scripts und das Inline-Script zur Warenkorbleerung erhalten dieselbe Nonce. Die produktive Script-CSP verwendet `'strict-dynamic'` ohne `'unsafe-inline'`; Entwicklungs-Ausnahmen sind ausdrücklich auf die Entwicklungsumgebung begrenzt. Die historischen Anforderungen aus ADR-018 bleiben bestehen und werden durch diese Umsetzung erfüllt.

## ADR-020: Newsletter nur mit gehashtem Single-Use-Token

Die Newsletter-Anmeldung verwendet Double-Opt-in mit 32 Zufallsbytes, ausschließlich gespeichertem SHA-256-Hash und 24 Stunden Gültigkeit. Die Bestätigung erfolgt durch ein bedingtes atomares Update und invalidiert den Token durch Nullsetzen von Hash und Ablaufzeitpunkt. Die API-Antwort bleibt generisch, um registrierte Adressen nicht offenzulegen. Die Test-Outbox ist auf lokale Entwicklung und CI begrenzt und enthält ebenso schützenswerte Roh-Token wie eine echte E-Mail.

## ADR-021: Prozesslokale Rate-Limits mit explizitem Proxy-Vertrauen

Login, Checkout und Newsletter erhalten feste Limits pro Minute; Überschreitungen liefern 429 mit `Retry-After`. Better Auth nutzt seinen atomaren In-Memory-Limiter, Checkout und Newsletter einen eigenen Fixed-Window-Limiter vor JSON- und Fachverarbeitung. Alle verwenden dieselbe Client-IP-Auswertung mit `TRUSTED_PROXIES`, Right-to-left-Prüfung und IPv6-/64-Normalisierung. Die Zähler gelten nur pro Prozess; der MVP bleibt bei einer Anwendungsinstanz und führt kein Redis ein. Produktion darf die App ausschließlich über den konfigurierten Reverse Proxy erreichbar machen.

## ADR-022: Getrennte Single-Instance-Umgebungen hinter Caddy

Phase 6 betreibt Production und Staging mit je genau einer Next.js-Instanz, eigener Migration, PostgreSQL-Datenbank und Upload-Volume. Caddy terminiert HTTPS für beide Domains; App und PostgreSQL erhalten keine öffentlichen Host-Ports. Uptime Kuma bindet seine Admin-Oberfläche ausschließlich an Loopback. Der Next.js-Standalone-Container läuft als nicht privilegierter Benutzer, während der lokale Compose-Build ausdrücklich beim Development-Target bleibt.

## ADR-023: Bestätigte Deployments und nachvollziehbare Restores

Staging deployt erst nach erfolgreichem Gesamt-CI auf `main`; Production erfordert manuellen Workflow, erfolgreichen CI-Nachweis und zwei Bestätigungen im Skript. Releases werden als unveränderliche Git-Archive mit gemeinsamem, außerhalb liegendem Env-Verzeichnis installiert. Vor einem Production-Update mit vorhandener Datenbank erstellt das Skript ein Backup. Fach-Backups enthalten PostgreSQL-Custom-Dumps, Uploads und SHA-256-Summen; Restores verlangen ausdrückliche destruktive Bestätigung und lassen die App zur Kontrolle gestoppt. Demo-Daten werden bei Deployments nicht geseedet.

## ADR-024: Testnachweise erzeugen kein automatisches Launch-Go

Phase 7 trennt automatisierte Regressionstests von manueller Provider-, Rechts-, Behörden- und Produktionsabnahme. Die Testwoche dokumentiert Schritte, erwartete Ergebnisse, Evidence und Findings; die Launch-Checkliste führt die Pflichtgates in Reihenfolge. Solange externe Nachweise oder hohe Findings offen sind, gilt NO-GO. SEPA und Klarna-Capture werden nicht durch Testdokumentation als implementiert dargestellt und erfordern eigene Freigaben.

## ADR-025: Freigegebenes Prototyp-Design als Shared Design System

Auf ausdrückliche Gründerfreigabe wird die Optik des klickbaren Prototyps in die echte Next.js-Anwendung übernommen. Zentrale React-Komponenten und Tailwind-Tokens definieren Markenfarben, Logo, Hero, Karten, Abstände und Formulare. Generische Demo-Bildpfade werden durch lokale SVG-Illustrationen ersetzt; echte Produkt- und Händlerfotos haben weiterhin Vorrang. Fortschrittsanzeigen verwenden native `progress`-Elemente statt Inline-Styles, damit die produktive CSP unverändert strikt bleiben kann. Zugängliche Namen, Preis- und Cutoff-Logik, Checkout, Admin und externe Dienste bleiben unverändert. Playwright prüft die neuen Komponenten, mindestens 44 Pixel große Mengen-Controls und neun zentrale Routen bei 390 × 844 Pixeln.
