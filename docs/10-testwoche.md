# Testwoche und Smoke-Test-Protokoll

## Ziel und Nachweislogik

Diese Checkliste prüft den freigegebenen MVP vor dem Launch. **Ein automatisierter Test ersetzt keine echte Provider-, Rechts-, Behörden- oder Produktionsabnahme.** Der aktuelle CI-Nachweis wird im zugehörigen Pull Request festgehalten; manuelle Ergebnisse werden unten im Fundprotokoll dokumentiert.

Status je Fall: `OFFEN`, `OK`, `FEHLER` oder `N/A` mit begründeter Entscheidung. Jeder manuelle `OK`-Eintrag benötigt Datum, testarende Person und einen Evidence-Link oder eine abgelegte Datei. `N/A` ist bei Pflichtfällen nur mit ausdrücklicher Gründerentscheidung zulässig.

## Testumgebung und Daten

- **Automatisiert:** ephemeres PostgreSQL 16, Chromium, Payment- und Mail-Mocks. Die Suite läuft mit einem Worker, weil die Tests eine Datenbank teilen.
- **Staging:** `https://staging.sales-fce.de` mit Mollie-Testmode, mailbox.org und einem öffentlich gültigen HTTPS-Webhook. Zugangsdaten kommen ausschließlich aus den geschützten Env-Dateien.
- **Demo-Daten:** ausschließlich in lokaler Entwicklung/CI oder auf einer ausdrücklich dafür freigegebenen Staging-Datenbank. Der Deployment-Prozess provisioniert keinen Demo-Katalog.
- **Wiederholbarkeit:** Für manuelle Fälle werden UUID-Suffixe bei E-Mail-Adressen, Händler-Slugs und Checkout-Keys verwendet. Vor manuellen Datenänderungen wird ein Backup erstellt; es gibt kein unbeaufsichtigtes Löschen von Bestellungen oder Händlerdaten.
- **Standard-Testkunde:** Erika Mustermann, `erika@example.invalid`, Demo-Weg 1, 94078 Freyung. Für weitere Fälle eine eindeutige Adresse wie `fall-<uuid>@example.invalid` verwenden.

Wichtige Demo-Preise: Bauernbrot 4,50 €, Frische Eier 4,20 € je Zehnerkarton. Verbindliche Konfiguration: MBW 30 €, Liefergebühr 4,99 €, portofrei ab 80 €, Lieferung Dienstag/Freitag 12–20 Uhr, Cutoff Sonntag/Mittwoch 23:59 Uhr in `Europe/Berlin`.

## Shop und Warenkorb

| ID | Durchführung und erwartetes Ergebnis | Nachweis | Status / Evidence |
| --- | --- | --- | --- |
| SHOP-01 | Startseite und `/haendler/backstube-am-urban` öffnen. Claim, Händlerstory, Sortiment, Gründungspartner-Badge und gemeinsame Design-Illustrationen sind sichtbar. | Playwright `shows the landing page and merchant assortment`; `uses shared illustrations and accessible cart progress` | OFFEN |
| SHOP-02 | 7 Bauernbrote und 2 Frische Eier aus zwei Händlern in einen Warenkorb legen und mit Karte bezahlen. Erwartung: eine `PAID`-Bestellung, zwei Positionen/ Merchant-IDs, Warenwert 39,90 €, Gebühr 4,99 €, Gesamt 44,89 €, genau eine Bestätigungsmail. | Playwright `completes one paid order with products from multiple merchants` | OFFEN |
| SHOP-03 | Händlerfilter und Mengenänderung prüfen; Warenkorb bleibt nach Reload erhalten, Lieferfenster und Fortschrittsanzeigen werden angezeigt, Mengen-Controls sind mindestens 44 × 44 px groß. | Playwright `filters products and calculates the cart after quantity changes` | OFFEN |
| SHOP-04 | Zentrale Seiten `/`, `/produkte`, `/haendler/backstube-am-urban`, `/warenkorb`, `/kasse`, `/newsletter`, `/impressum`, `/datenschutz` und `/agb` bei 390×844 px öffnen. Kein horizontaler Overflow; Bestellbutton bleibt sichtbar. | Playwright `keeps central shop pages within a mobile viewport` | OFFEN |

## MBW, Gebühren und Cutoff

| ID | Durchführung und erwartetes Ergebnis | Nachweis | Status / Evidence |
| --- | --- | --- | --- |
| MBW-01 | API-Checkout mit 1 Bauernbrot senden. Erwartung: HTTP 409 `MINIMUM_ORDER_VALUE_NOT_MET`, keine Bestellung. Exakt 30 € wird in der Unit-Suite akzeptiert. | Playwright `enforces the minimum order and free delivery threshold on the server`; `src/commerce/cart.test.ts` | OFFEN |
| MBW-02 | 7 Bauernbrote ergeben 31,50 € + 4,99 € = 36,49 €. 18 Bauernbrote ergeben 81,00 € und ab exakt 80 € Warenwert 0 € Gebühr. Browserpreise werden serverseitig neu berechnet. | Playwright Grenzwert- und Preismanipulationstests | OFFEN |
| CUT-01 | Winter: Sonntag 22:59 UTC gehört zur Dienstagstour, 23:00 UTC zur Freitagstour. Sommer: Mittwoch 21:59 UTC gehört zur Freitagstour, 22:00 UTC zur nächsten Dienstagstour. | `src/commerce/delivery.test.ts` | OFFEN |
| CUT-02 | Frühlings- und Herbstumstellung prüfen: Lieferbeginn/-ende und Cutoff bleiben lokal korrekt, UTC-Offset wechselt wie erwartet. Anzeigen im Warenkorb mit aktueller Staging-Zeit abgleichen. | Unit-Tests plus manueller Staging-Abgleich | OFFEN |
| CUT-03 | Kurz vor und nach einem realen Cutoff je eine Bestellung auslösen. Vor Cutoff gilt die nächste Tour, danach die darauffolgende; veraltetes `tourDate` wird mit HTTP 409 abgelehnt. | Manueller Staging-Test mit protokollierter UTC-/Lokalzeit | OFFEN |

## Zahlung, Idempotenz und E-Mail

| ID | Durchführung und erwartetes Ergebnis | Nachweis | Status / Evidence |
| --- | --- | --- | --- |
| PAY-01 | Karte im Mock erfolgreich abschließen und denselben Webhook wiederholen. Bestellung bleibt `PAID`, Outbox bleibt `SENT` mit `attempts=1`, Warenkorb wird geleert. | Playwright `completes a card purchase and ignores a duplicate webhook` | OFFEN |
| PAY-02 | Klarna im Mock autorisieren. Erwartung: `ACCEPTED`, eine Bestätigung, **kein Capture**. Capture bei Auslieferung ist ein separater Launch-Blocker aus `docs/11-launch.md`. | Playwright `accepts a Klarna authorization and sends one confirmation` | OFFEN |
| PAY-03 | Zahlung abbrechen. Bestellung wird `CANCELLED`, keine Bestätigungsmail, Warenkorb bleibt erhalten. | Playwright `keeps the cart and sends no confirmation after cancellation` | OFFEN |
| PAY-04 | Denselben Checkout-Key zweimal mit identischen Daten senden: gleiche Order, `created=false`, genau ein Datensatz. Danach Menge ändern: HTTP 409 `CHECKOUT_KEY_CONFLICT`, weiterhin ein Datensatz. | Playwright `reuses an idempotent checkout and rejects a changed fingerprint` | OFFEN |
| PAY-05 | Echten Mollie-Testmode für Karte und Klarna auf Staging durchlaufen: Redirect, öffentlich signierter Webhook, Betrag/Währung/Bestellzuordnung, Abbruch und Duplikat. Keine produktive Capture oder Erstattung ohne gesonderte Freigabe. | Manueller Provider-Nachweis mit Test-IDs, keine Secrets im Protokoll | OFFEN |
| PAY-06 | SEPA-Lastschrift nicht als vorhandene Zahlart anzeigen oder testen. Falls sie zum Launch angeboten werden soll, sind Mandatsflow, Erstautorisierung und eigene Tests vorher separat freizugeben. | Entscheidungsnachweis in `docs/11-launch.md` | OFFEN |
| MAIL-01 | Bestellbestätigung und Newsletter über echten mailbox.org-Versand prüfen: Absender, Empfänger, Text, Link, Zustellzeit und Wiederholung nach SMTP-Fehler. | Manueller SMTP-Nachweis; Mock-Outbox nur als technische Vorprüfung | OFFEN |

## Admin, Kommissionierung und Abrechnung

| ID | Durchführung und erwartetes Ergebnis | Nachweis | Status / Evidence |
| --- | --- | --- | --- |
| ADM-01 | Geschützten Admin-Bereich und CSV-Routen ohne Session aufrufen; öffentliche Registrierung versuchen. Erwartung: Weiterleitung/403 beziehungsweise 400. Danach Admin-Login und Rate-Limit prüfen. | Playwright Admin- und Security-Tests | OFFEN |
| ADM-02 | Händler und Produkt mit lokalem Bild anlegen, ändern, deaktivieren/reaktivieren. Upload-Signatur, Dateigröße und Bildauslieferung prüfen. | Playwright `manages catalog, picking lists and paid-only monthly billing`; Upload-Unit-Tests | OFFEN |
| ADM-03 | Kommissionierliste je Händler/Tourtag als HTML und CSV prüfen. `PAID` und `ACCEPTED` erscheinen, andere Status nicht; Snapshots und Aggregationen stimmen. | Playwright plus `src/admin/picking.test.ts` | OFFEN |
| BILL-01 | Monatsvorschau/CSV prüfen: nur `PAID` nach Lieferdatum, Brutto-Warenumsatz ohne Liefergebühr, 0-%-Phase Startmonat + 2 Folgemonate, danach Satz abzüglich Treuerabatt mit 12-%-Untergrenze, kaufmännische Cent-Rundung, Fälligkeit am 10. des Folgemonats. | Playwright plus `src/admin/billing.test.ts` | OFFEN |
| BILL-02 | `FINALIZED`- und `PAID`-Abrechnungen erneut exportieren: HTTP 409. Erstattungen/Korrekturen nur nach separatem Fachkonzept, nicht im Test beschönigen. | Playwright sowie manueller Fach-Nachweis | OFFEN |

## Datenschutz, Newsletter und Security

| ID | Durchführung und erwartetes Ergebnis | Nachweis | Status / Evidence |
| --- | --- | --- | --- |
| PRIV-01 | Vor Consent-Entscheidung Netzwerkverkehr aufzeichnen: keine optionalen externen Requests. Beide Auswahlen und Persistenz prüfen. | Playwright Consent-Tests | OFFEN |
| PRIV-02 | Impressum, Datenschutz und AGB auf Platzhalter prüfen. Vor Launch müssen alle Platzhalter ersetzt und die Texte anwaltlich freigegeben sein; der technische Marker-Test ist keine Rechtsfreigabe. | Playwright plus manueller Rechtsnachweis | OFFEN |
| NEWS-01 | Newsletter anmelden: generische Antwort, nur SHA-256-Hash in DB, 24-h-Link, Bestätigung, Einmalverwendung und abgelaufenen Link Ablehnung prüfen. | Playwright Double-Opt-in-Tests | OFFEN |
| NEWS-02 | Vor erstem echten Newsletter Abmeldelink, Versandprozess, Protokollierung und Speicherfristen manuell abnehmen. | Manueller Nachweis; aktuell offener Launch-Punkt | OFFEN |
| SEC-01 | Security Header, Request-Nonce und produktives HSTS prüfen. Login 5/60 s, Checkout 30/60 s, Newsletter 5/60 s: 429 mit `Retry-After`; andere Clients bleiben nutzbar. | Playwright plus Deployment-CI-Headerassertion | OFFEN |
| SEC-02 | Auf Staging echte Proxy-Kette prüfen: `TRUSTED_PROXIES=CADDY_IP`, App nicht direkt öffentlich, keine IP-Spoofing-Umgehung über direkte App-Erreichbarkeit. | Manueller Produktionsnetzwerk-Nachweis | OFFEN |

## Betrieb und Dokumentation

| ID | Durchführung und erwartetes Ergebnis | Nachweis | Status / Evidence |
| --- | --- | --- | --- |
| OPS-01 | Produktionsimage starten: Healthcheck, Migration und Admin ohne Demo-Daten. Compose und Caddy validieren; HSTS, Nonce und `nosniff` asserts. | Deployment-Job in CI | OFFEN |
| OPS-02 | Backup mit DB- und Upload-Marker erstellen, Checksummen und Retention prüfen, Marker vor Restore entfernen und in Wegwerf-Zielen wiederfinden. | Deployment-Job `Verify backup retention and restore` | OFFEN |
| OPS-03 | Auf dem Zielsystem täglichen Backup-Lauf, externe verschlüsselte Kopie und tatsächlichen Restore inklusive Uploads nachweisen. Serverlokale Kopie allein genügt nicht. | Manueller Betriebsnachweis | OFFEN |
| OPS-04 | Uptime-Monitore für Production/Staging und Benachrichtigung über mailbox.org auslösen und Empfang prüfen. Admin-Zugang bleibt loopback/SSH. | Manueller Monitoring-Nachweis | OFFEN |
| DOC-01 | Eine nicht am Coding beteiligte Person führt Setup, Deployment, Backup und Restore allein anhand `docs/01-setup.md` und `docs/09-betrieb.md` aus. Unklarheiten werden als Finding aufgenommen. | Manueller Reproduzierbarkeitsnachweis | OFFEN |

## Fundprotokoll

Noch keine Testwoche durchgeführt; die Tabelle ist absichtlich leer und keine Aussage über Fehlerfreiheit.

| Finding-ID | Schwere | Schritt / Reproduktion | Erwartet / tatsächlich | Evidence | Fix-Branch / PR | Regressionstest | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | — | — | — |

Schweregrade: **Blocker** = Launch verboten, **hoch** = vor Launch beheben, **mittel/niedrig** = nur mit dokumentierter Gründerakzeptanz verschiebbar. Jeder Fix erhält einen fokussierten `fix/`-Branch und einen Regressionstest.

## Abschluss der Testwoche

- Alle automatisierten Suites und der Deployment-Job sind auf dem finalen Stand grün.
- Alle manuellen Pflichtfälle sind mit Evidence bewertet; offene Blocker und hohe Findings sind behoben und regressionstestet.
- Verbleibende mittlere/niedrige Findings haben eine ausdrückliche Gründerentscheidung.
- Die Punkte in `docs/11-launch.md` werden unabhängig davon abgearbeitet; ein grüner Mock-Test allein erzeugt kein Go.
