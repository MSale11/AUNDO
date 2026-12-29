# Backlog

Neue Ideen werden hier gesammelt und erst nach ausdrücklicher Freigabe implementiert.

## Fachliche Ideen

- SEPA-Lastschrift über `directdebit` einschließlich Mandatsvereinbarung und Erstautorisierung; separater Plan und eigene Tests erforderlich.
- Produkte mit variablem Gewicht und dezimaler Menge; dafür muss das bisherige ganzzahlige `OrderItem.quantity` fachlich und technisch erweitert werden.
- Kommissionierliste zusätzlich als PDF; CSV hat bei Scope-Druck Vorrang.
- CleverReach-Anbindung nach erfolgreichem eigenem Double-Opt-in.
- Kunden-Abo, Tourensoftware, Mehrweg, Care-Lieferungen und B2B-Portal bleiben außerhalb des MVP.

## Vor Live-Gang erforderlich

- Klarna-Capture bei Auslieferung einschließlich Fehler- und Teilerstattungsprozessen.
- Echte Mollie-Testmode-Abnahme mit Test-API-Key, aktivierten Zahlarten und öffentlich erreichbarem HTTPS-Webhook.
- Echter SMTP-Versand über mailbox.org einschließlich Wiederholungstest.
- Steuerlich prüffähige Belegdaten sowie Korrekturen und nachträgliche Erstattungen bereits exportierter Abrechnungsmonate.
- CSP-Nonce oder Hash für das statische Inline-Script zur Warenkorbleerung bei der Security-Härtung.
- Umgang mit gewichteten Produkten und möglichen Mengennachkommastellen.
