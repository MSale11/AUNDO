# Datenmodell

Das verbindliche Schema befindet sich in `prisma/schema.prisma`.

## Entitäten

| Modell | Zweck |
| --- | --- |
| `Merchant` | Händlerprofil, Gründungspartner-Status und Provisionsparameter |
| `Category` | Optionale, hierarchische Produktkategorien |
| `Product` | Aktuelles Sortiment und aktueller Verkaufspreis je Händler |
| `Customer` | Fachliches Kundenprofil und Lieferadresse |
| `Tourday` | Konkreter Tourtag mit Cutoff und zugesagtem Lieferfenster |
| `Order` | Bestellung mit Zahlungsstatus und unveränderlicher Lieferadresse |
| `OrderItem` | Einzelposition mit Händler-, Produkt-, Preis- und Mengensnapshot |
| `OrderConfirmationEmail` | Unique E-Mail-Outbox je Bestellung mit Claim-Status und Versuchszähler |
| `MerchantBilling` | Monatsabrechnung je Händler mit Provisionssnapshot |
| `Config` | Schlüsselbasierte JSON-Laufzeitkonfiguration mit Vorrang vor Umgebungsvariablen |
| `NewsletterSubscriber` | Double-Opt-in-Status und gehashte Bestätigungstoken |
| `User`, `Session`, `Account`, `Verification` | Technische Better-Auth-Modelle für Admin-Sessions und Credential-Hashes |

## Beziehungen

- Ein Händler hat viele Produkte, Bestellpositionen und Abrechnungen.
- Eine Kategorie kann Unterkategorien und Produkte haben.
- Eine Bestellung gehört zu einem Kunden und genau einem Tourtag.
- Eine Bestellung hat viele Positionen; jede Position ist genau einem Händler zugeordnet.
- Eine Monatsabrechnung ist je Händler und Monat eindeutig.

## Verbindliche Entscheidungen

### Geldbeträge

Alle Geldbeträge werden als ganzzahlige Cent-Werte gespeichert. Provisionssätze verwenden `Decimal(5, 2)`.

### Historische Genauigkeit

`Order`, `OrderItem` und `MerchantBilling` speichern die für den jeweiligen Vorgang maßgeblichen Daten als Snapshot. Spätere Änderungen an Produktpreisen, Kundendaten oder Provisionsparametern verändern die Historie nicht.

### Tour und Zeitzone

`deliveryDate` ist ein Kalenderdatum. `cutoffAt`, `deliveryStart` und `deliveryEnd` sind eindeutige Zeitstempel. Die fachliche Berechnung erfolgt in `Europe/Berlin` und wird mit Unit-Tests einschließlich Sommerzeitumstellung abgesichert.

### Löschverhalten

- `Restrict` verhindert das Löschen referenzierter Händler, Kunden und Tourtage.
- `SetNull` erhält Kategorien, Produkte und Bestellpositionen beim Löschen optionaler Referenzen.
- `Cascade` entfernt Positionen nur zusammen mit ihrer zugehörigen Bestellung.

### Newsletter

`NewsletterSubscriber.email` ist eindeutig und normalisiert gespeichert. Der Status `PENDING`, `CONFIRMED` oder `UNSUBSCRIBED` wird zusammen mit `confirmedAt`, `unsubscribedAt` und den Zeitstempeln geführt. Nur der SHA-256-Hash des Double-Opt-in-Tokens wird in `tokenHash` gespeichert; Roh-Token erscheinen ausschließlich im Bestätigungslink. `tokenExpiresAt` begrenzt den Link auf 24 Stunden. Bei erfolgreicher Bestätigung werden Hash und Ablaufzeitpunkt atomar auf `null` gesetzt, wodurch derselbe Link nicht erneut verwendet werden kann. Die bestehenden Felder waren bereits im Schema vorhanden; Phase 5 benötigte keine weitere Migration. Ablauf, Einmalverwendung und Versand sind in [Recht, Datenschutz und Security](08-recht-datenschutz.md) dokumentiert.

### Authentifizierung

`User` enthält neben den Better-Auth-Standardfeldern eine `role`; nur `admin` darf den Admin-Bereich verwenden. `Account` speichert den Credential-Passwort-Hash, niemals das Klartextpasswort. Sessions und Verification-Daten haben eigene Tabellen mit Relation zu `User`. `Customer` bleibt das fachliche Kundenprofil und wird nicht für den Admin-Login verwendet.

### Laufzeitkonfiguration und Abrechnung

`Config` enthält die zehn dokumentierten Shop-Overrides. `MerchantBilling` ist je Händler und Monat eindeutig und speichert bei jedem Export Umsatz, Provisionssatz, Provision, Auszahlungsbetrag, Fälligkeit und Status als Snapshot. Die verbindlichen Berechnungsregeln einschließlich Brutto-Umsatz, ausgeschlossener Liefergebühr, dreimonatiger Testphase und der ausschließlichen Berücksichtigung von `PAID` stehen in [Admin, Kommissionierung und Abrechnung](07-admin.md).
