# Checkout, Zahlungen und Bestellbestätigung

## Kaufprozess

1. Der Browser sendet Kundendaten, Produkt-IDs, Mengen, Zahlart, bestätigtes Lieferfenster und einen UUID-Checkout-Schlüssel an `/api/checkout`.
2. Der Server lädt aktive Produkte und berechnet Preise, MBW und Liefergebühr neu. Browser-Preise werden nicht übernommen.
3. Kunde und Tourtag werden eindeutig zugeordnet. Die Bestellung wird zunächst als `PENDING_PAYMENT` mit Positions-Snapshots gespeichert.
4. Der Payment-Provider erzeugt die Zahlung. Mollie erhält denselben UUID-Schlüssel als Idempotency-Key.
5. Der Kunde wird zur Zahlseite weitergeleitet. Erst ein verifizierter Webhook ändert den Bestellstatus.
6. Bei `PAID` oder `ACCEPTED` wird genau ein Outbox-Eintrag für die Bestellbestätigung angelegt und der Versand gestartet. Erst die Retourseite leert den Browser-Warenkorb.

`checkoutKey` und `checkoutFingerprint` verhindern doppelte Bestellungen bei Wiederholungen und die Wiederverwendung eines Schlüssels mit anderen Daten. Ein geändertes Lieferfenster wird mit HTTP 409 abgelehnt.

## Provider und Zahlarten

- `PAYMENT_PROVIDER=mollie` verwendet das offizielle SDK `mollie-api-typescript`.
- Freigegeben sind `creditcard` und `klarna`.
- `PAYMENT_PROVIDER=mock` verwendet einen lokalen Provider, dessen Komplett- und Abbruchrouten denselben HTTP-Webhook aufrufen wie Mollie.
- Mocks sind außerhalb der Produktion standardmäßig erlaubt. In Produktion benötigen sie zusätzlich `ALLOW_MOCK_SERVICES=true` und dürfen nicht versehentlich aktiv sein.

Für Klarna werden Positionen, Rechnungs- und Lieferadresse übergeben. `authorized` wird als `ACCEPTED` behandelt. **Vor einem Live-Betrieb muss der Capture-Prozess bei Auslieferung noch implementiert und getestet werden.** Klarna prüft jede Zahlung individuell; eine Annahme ist nicht garantiert. Optionale VAT-Felder werden nicht mit erfundenen Steuerwerten befüllt. Für die Händlerabrechnung ist der Brutto-Warenumsatz verbindlich definiert; steuerlich prüffähige Belegdaten und VAT-Angaben bleiben vor produktiver Nutzung zu klären.

SEPA-Lastschrift ist nicht Teil dieser Freigabe. Der erforderliche Mandats- und Erstautorisierungsflow steht im Backlog.

## Webhook-Verarbeitung

`POST /api/webhooks/mollie` verarbeitet Formular- und JSON-Aufrufe:

- Mit `MOLLIE_WEBHOOK_SECRET` wird die Signatur über den unveränderten Raw-Body geprüft. Ohne Secret wird der Legacy-Ablauf unterstützt.
- Die Zahlungs-ID wird validiert und die Zahlung anschließend beim Provider abgerufen. Der Webhook-Body allein wird niemals als Beweis verwendet.
- Bestell-ID, Bestellnummer, Betrag und Währung müssen zur gespeicherten Bestellung passen.
- `open`/`pending` → `PENDING_PAYMENT`, `authorized` → `ACCEPTED`, `paid` → `PAID`, `canceled`/`expired` → `CANCELLED`, `failed` → `PAYMENT_FAILED`, `refunded`/`charged_back` → `REFUNDED`.
- Ein bezahlter oder akzeptierter Status regressiert nicht auf `PENDING_PAYMENT` oder von `PAID` auf `ACCEPTED`.

## E-Mail-Outbox und Duplikate

`OrderConfirmationEmail` besitzt eine Unique-Beziehung zur Bestellung und die Status `PENDING`, `SENDING`, `SENT` und `FAILED`.

- Nur `PAID` und `ACCEPTED` erzeugen einen Outbox-Eintrag.
- Ein conditional Update startet den Versand; parallele oder wiederholte Webhooks erhöhen die Versuchszählung nicht erneut.
- `FAILED` wird bei einem späteren Webhook erneut versucht. Ein seit 15 Minuten unveränderter `SENDING`-Eintrag kann ebenfalls übernommen werden.
- Gespeichert wird nur ein kurzer technischer Fehlercode, niemals SMTP-Zugangsdaten oder vollständige Fehler mit Secrets.

Wie bei jedem Versand ohne transaktionales Messaging-System ist ein Crash zwischen SMTP-Annahme und Datenbank-Commit nicht vollständig ausgeschlossen. Der Prozess verhindert Duplikate im normalen und parallelen Webhook-Betrieb, garantiert aber keine verteilte Exactly-once-Zustellung.

## Fehlerfälle

| Fall | Verhalten |
| --- | --- |
| Zahlungsabbruch oder Ablauf | Bestellung `CANCELLED`, keine Bestätigungsmail, Warenkorb bleibt erhalten |
| Zahlungsfehlschlag | Bestellung `PAYMENT_FAILED`, keine Bestätigungsmail |
| Doppelter Webhook | Erneute Statusprüfung, kein zweiter Versand und keine höhere Attempt-Zahl nach `SENT` |
| SMTP-Fehler | Outbox `FAILED`, Webhook darf fehlschlagen, späterer Webhook wiederholt den Versand |
| Preis- oder Produktmanipulation | Server berechnet neu; nicht mehr verfügbare Produkte werden abgelehnt |
| Veraltetes Lieferfenster | HTTP 409, keine Bestellung |
| Wiederholter Checkout | Gleicher Fingerprint liefert dieselbe Zahlung; anderer Fingerprint wird mit HTTP 409 abgelehnt |

## Echte Mollie- und SMTP-Abnahme

Die automatisierten Tests verwenden Mocks und sind **kein Ersatz für die externe Provider-Abnahme**. Dafür werden benötigt:

- ein Mollie-Test-API-Key und aktivierte Zahlarten Kreditkarte und Klarna,
- ein öffentlich über HTTPS erreichbarer `APP_URL`-Endpunkt für echte Webhooks, beispielsweise die spätere Staging-Umgebung,
- SMTP-Zugang für mailbox.org und eine absendergehörige `MAIL_FROM`-Adresse,
- ein Testlauf für Karte, Klarna-Autorisierung und Capture, Abbruch, Fehlschlag, doppelten Webhook und SMTP-Wiederholung.

Zugangsdaten werden ausschließlich lokal oder als GitHub-/Deployment-Secrets hinterlegt und niemals in Chat, Git oder Logs kopiert. Aus der Entwicklungssandbox werden keine öffentlichen Tunnel erstellt.

## Tests und Migration

Die Migration `20261229162411_checkout_payments` ergänzt Checkout-Felder und die E-Mail-Outbox. CI führt Migration, Schema-Diff, Seed, Unit-Tests und die Playwright-Suite aus. Die Kauftests prüfen Karte, Klarna, Abbruch, doppelte Webhooks, serverseitige Preisneuberechnung, Outbox-Status und Attempt-Zählung direkt in PostgreSQL.
