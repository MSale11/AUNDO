# Backlog

Neue Ideen werden hier gesammelt und erst nach ausdrücklicher Freigabe implementiert.

## Fachliche Ideen

- SEPA-Lastschrift über `directdebit` einschließlich Mandatsvereinbarung und Erstautorisierung; separater Plan und eigene Tests erforderlich.
- Produkte mit variablem Gewicht und dezimaler Menge; dafür muss das bisherige ganzzahlige `OrderItem.quantity` fachlich und technisch erweitert werden.
- Kommissionierliste zusätzlich als PDF; CSV hat bei Scope-Druck Vorrang.
- CleverReach-Anbindung nach erfolgreichem eigenem Double-Opt-in.
- Kunden-Abo, Tourensoftware, Mehrweg, Care-Lieferungen und B2B-Portal bleiben außerhalb des MVP.

## Vor Live-Gang erforderlich

Die verbindliche Reihenfolge und der aktuelle NO-GO-Status stehen in [Launch-Checkliste und Go/No-Go](11-launch.md); manuelle Nachweise werden in [Testwoche und Smoke-Test-Protokoll](10-testwoche.md) gesammelt.

- LMHV-/Kühlketten-Absprache mit dem Landratsamt einschließlich protokolliertem Übergabeprozess.
- Klarna-Capture bei Auslieferung einschließlich Fehler- und Teilerstattungsprozessen.
- Echte Mollie-Testmode-Abnahme mit Test-API-Key, aktivierten Zahlarten und öffentlich erreichbarem HTTPS-Webhook.
- Echter SMTP-Versand über mailbox.org einschließlich Wiederholungstest.
- Steuerlich prüffähige Belegdaten sowie Korrekturen und nachträgliche Erstattungen bereits exportierter Abrechnungsmonate.
- Anwaltliche Vervollständigung und Prüfung von Impressum, Datenschutz, AGB und Widerruf einschließlich aller Platzhalter, Speicherfristen und Steuerangaben.
- Newsletter-Abmeldelink, Versandprozess und Protokollierung vor dem ersten echten Newsletter; Consent-Nachweis vor dem Einsatz optionaler Dienste.
- Echte Hetzner-Inbetriebnahme mit DNS, TLS, Proxy-IP, Single-Instance-Prüfung, Monitoring-Benachrichtigung und Restore auf dem Zielsystem.
- Verschlüsselte externe Backup-Kopie einschließlich Rückübertragungs-Test; serverlokale Backups allein reichen nicht für einen Totalverlust.
- Umgang mit gewichteten Produkten und möglichen Mengennachkommastellen.
