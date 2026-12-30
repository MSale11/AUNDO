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
| `Config` | Schlüsselbasierte JSON-Konfiguration für spätere Admin-Pflege |
| `NewsletterSubscriber` | Double-Opt-in-Status und gehashte Bestätigungstoken |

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

`deliveryDate` ist ein Kalenderdatum. `cutoffAt`, `deliveryStart` und `deliveryEnd` sind eindeutige Zeitstempel. Die fachliche Berechnung erfolgt in einer späteren Phase in `Europe/Berlin` und wird mit Unit-Tests einschließlich Sommerzeitumstellung abgesichert.

### Löschverhalten

- `Restrict` verhindert das Löschen referenzierter Händler, Kunden und Tourtage.
- `SetNull` erhält Kategorien, Produkte und Bestellpositionen beim Löschen optionaler Referenzen.
- `Cascade` entfernt Positionen nur zusammen mit ihrer zugehörigen Bestellung.

### Newsletter

Nur der Hash des Double-Opt-in-Tokens wird gespeichert. Roh-Token erscheinen ausschließlich im Bestätigungslink.

### Authentifizierung

Die technischen Better-Auth-Modelle werden mit der Auth-Implementierung ergänzt. `Customer` bleibt das fachliche Kundenprofil.

## Vor Phase 4 zu definierende Abrechnungsdetails

Vor der Implementierung des Monatsexports muss dokumentiert werden, ob `revenueCents` brutto oder netto ist und wie Liefergebühren auf Händler verteilt werden.
