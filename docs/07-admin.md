# Admin, Kommissionierung und Abrechnung

## Zugang und Provisionierung

Der Bereich unter `/admin` verwendet Better Auth mit E-Mail/Passwort. Die öffentliche Registrierung ist deaktiviert. Vor `npm run prisma:seed` werden `ADMIN_EMAIL` und `ADMIN_PASSWORD` gemeinsam gesetzt; der Seed legt beziehungsweise aktualisiert dieses Administratorkonto und hasht das Passwort mit Better Auth. `BETTER_AUTH_SECRET` muss ein eigener, langer Zufallswert sein. Zugangsdaten gehören ausschließlich in `.env` oder in GitHub-/Deployment-Secrets.

Die Anmeldung erfolgt unter `/admin/login`. Seiten des Dashboards prüfen die Admin-Rolle serverseitig; Server Actions und CSV-Routen wiederholen diese Prüfung. `Customer` bleibt vom technischen `User`-Modell getrennt.

## Bereiche

| Route | Funktion |
| --- | --- |
| `/admin` | Anzahl Händler, Produkte und Bestellungen |
| `/admin/haendler` | Händler anlegen, bearbeiten, deaktivieren und reaktivieren |
| `/admin/produkte` | Produkte anlegen, bearbeiten, deaktivieren und reaktivieren; lokaler Bild-Upload |
| `/admin/bestellungen` | Bestellungen je Tourtag und Links zu Händler-Kommissionierlisten |
| `/admin/abrechnung` | Monatsvorschau und CSV-Export je Händler |
| `/admin/einstellungen` | MBW, Gebühren, Portofrei-Grenze, Provision und Lieferfenster |

Deaktivierung ersetzt das physische Löschen von katalogischen Einträgen, damit Bestell- und Abrechnungshistorie erhalten bleibt.

## Laufzeitkonfiguration

Die zehn bekannten `Config`-Schlüssel überschreiben die entsprechenden Umgebungsvariablen. Warenkorb, Kasse, Checkout, Startseite und Abrechnung lesen dieselbe Laufzeitkonfiguration. Der Seed überschreibt vorhandene Konfigurationswerte nicht. „Overrides zurücksetzen“ löscht nur diese zehn Datenbankeinträge, worauf wieder die Umgebungswerte gelten.

Die Standardprovision ist der Vorgabewert für neu angelegte Händler. Bestehende Händler behalten ihren eigenen `commissionPercent`; Untergrenze und Treuerabatt kommen aus der Laufzeitkonfiguration.

## Lokale Produktbilder

Uploads akzeptieren höchstens 5 MiB und ausschließlich JPEG, PNG oder WebP mit passender Dateisignatur. Der Server vergibt einen UUID-Dateinamen. Standardmäßig liegt die Datei unter `.data/uploads` und wird über `/uploads/[filename]` mit `nosniff` ausgeliefert; `UPLOAD_DIR` kann den Speicherort ändern. `.data` ist von Git und Docker-Images ausgeschlossen.

Für den Produktivbetrieb setzt `compose.production.yaml` `UPLOAD_DIR=/data/uploads` auf einem benannten Volume je Umgebung; Backup und Restore sind in [Betrieb, Deployment, Backup und Monitoring](09-betrieb.md) dokumentiert. Die Server-Action-Grenze und Caddy erlauben 6 MB, damit eine 5-MiB-Datei einschließlich Formular-Overhead übertragen werden kann.

## Kommissionierlisten

Druck-HTML und CSV enthalten nur `PAID`- und `ACCEPTED`-Bestellungen des gewählten Händlers und Tourtags. Die HTML-Liste aggregiert Produkte über Bestellungen hinweg und zeigt zusätzlich die einzelnen Kundenaufträge. Verwendet werden die Preis- und Produkt-Snapshots der Bestellpositionen, nicht aktuelle Katalogdaten.

CSV verwendet UTF-8 mit BOM, Semikolon und deutschem Dezimalkomma. Quotes, Trennzeichen und Formel-Injection werden behandelt. Beide Export-Routen verlangen eine Admin-Session und antworten mit `private, no-store`.

## Verbindliche Monatsabrechnung

Die Vorschau und der CSV-Export verwenden folgende Regeln:

1. Berücksichtigt werden ausschließlich `PAID`-Bestellungen, zugeordnet über das Lieferdatum des Tourtags zum ausgewählten Kalendermonat. `ACCEPTED` ist insbesondere vor dem Klarna-Capture nicht auszahlungsrelevant; `PENDING_PAYMENT`, `PAYMENT_FAILED`, `CANCELLED` und `REFUNDED` sind ebenfalls ausgenommen.
2. `revenueCents` ist der Brutto-Warenumsatz aus den gespeicherten Händlerpositionen. Die gebündelte Liefergebühr ist nicht enthalten und verbleibt bei Sale’s FCE.
3. Die 0-%-Testphase umfasst den Kalendermonat des `commissionTestStart` und die zwei folgenden Kalendermonate. Ab dem vierten Kalendermonat gilt der normale Satz.
4. Nach der Testphase gilt der händlerspezifische Satz abzüglich des konfigurierten Treuerabatts je vollem Jahr am Monatsende, jedoch mindestens die konfigurierte Untergrenze.
5. Die Provision wird kaufmännisch auf ganze Cent gerundet; `payoutCents = revenueCents - commissionCents`. Fällig ist der Betrag am 10. des Folgemonats.

Der Export speichert beziehungsweise aktualisiert einen `MerchantBilling`-Entwurf und setzt `exportedAt`. Ein erneuter Export berechnet einen `DRAFT` mit den dann aktuellen Bestell- und Stammdaten neu. `FINALIZED` und `PAID` werden mit HTTP 409 geschützt. Die CSV enthält eine zusammenfassende Zeile mit Umsatz, Satz, Provision, Auszahlungsbetrag, Testphase, Treuejahren und Fälligkeitsdatum.

## Bewusste Grenzen

- Es gibt noch keine Finalisierung, echte Auszahlung oder PDF-Kommissionierliste.
- Nachträgliche Erstattungen und Korrekturen bereits exportierter Monate benötigen ein separates Fachkonzept.
- Steuerlich prüffähige Belegdaten und VAT-Angaben bleiben vor Live-Gang zu klären.
- Der Klarna-Capture bei Auslieferung ist weiterhin Pflicht.
- Login-Rate-Limit und Proxy-Vertrauen sind zusammen mit den übrigen Security-Maßnahmen in [Recht, Datenschutz und Security](08-recht-datenschutz.md) dokumentiert.

## Verifikation

Unit-Tests decken Validierung, Upload-Signaturen, Laufzeitkonfiguration, Provisionsgrenzen, Testphase, Treuejahre, Rundung und CSV-Inhalte ab. Playwright prüft Zugriffsschutz und deaktivierte Registrierung, Login, Händler-/Produkt-CRUD, Bild-Auslieferung, Konfigurationswirkung, Checkout, Kommissionierung sowie Paid-only-Abrechnung und den Schutz finalisierter Entwürfe. E2E-Tests laufen wegen der gemeinsam genutzten Datenbank mit einem Worker; nach jedem Admin-Test werden die Standardkonfigurationswerte wiederhergestellt.
