# Launch-Checkliste und Go/No-Go

## Aktuelle Empfehlung: NO-GO

Der Zieltermin Januar 2027 ändert nichts an den Pflichtnachweisen. **Der aktuelle Stand ist nicht launchbereit**, weil die Code-PRs noch Drafts sind und externe Rechts-, Provider-, Behörden- und Produktionsnachweise offen sind. Diese Datei wird erst nach dokumentiertem Abschluss aller Pflichtgates auf `GO` gesetzt.

Verbindliche Legende: `OFFEN` = Nachweis fehlt, `IN PRÜFUNG` = Nachweis läuft, `OK` = Evidence vorliegt und wurde von der verantwortlichen Person akzeptiert, `N/A` = nur mit schriftlicher Gründerentscheidung und fachlicher Begründung.

## Pflichtgates in Reihenfolge

| Nr. | Gate und erforderliche Evidence | Verantwortlich | Status / Evidence |
| --- | --- | --- | --- |
| 1 | **Code-Stand:** PR #1–#6 und den Testwochen-PR geprüft, gegebenenfalls gemergt; `main` mit komplettem CI grün. Kein ungeprüfter Draft gilt als Launch-Stand. | Gründer + Review | OFFEN |
| 2 | **Automatisierte Testwoche:** Unit-, Playwright- und Deployment-Jobs auf dem finalen SHA grün; Multi-Händler-Kauf, MBW/Gebühren, Idempotenz und Mobile eingeschlossen. | Technik | OFFEN |
| 3 | **Manuelle Testwoche:** `docs/10-testwoche.md` vollständig bewertet; keine offenen Blocker/hohen Findings, Restfälle ausdrücklich akzeptiert. | Gründer + Technik | OFFEN |
| 4 | **Rechtstexte:** Impressum, Datenschutz, AGB, Widerrufsbelehrung und Musterformular vollständig, Platzhalter entfernt, anwaltlich freigegeben; Steuer-/VAT-Anahmen geklärt. | Gründer + Anwalt/Steuerberatung | OFFEN |
| 5 | **LMHV und Kühlkette:** Abstimmung mit dem Landratsamt, verantwortliche Personen, Temperatur-/Übergabeprozess und Protokoll abgelegt. | Gründer + Landratsamt/Händler | OFFEN |
| 6 | **Zahlartenentscheidung:** Kreditkarte und Klarna fachlich freigegeben. SEPA nur nach separat implementiertem Mandats-/Erstautorisierungsflow; andernfalls bleibt die Zahlart ausgeblendet. | Gründer + Payment-Verantwortlicher | OFFEN |
| 7 | **Klarna-Capture:** Capture bei Auslieferung inklusive Fehler-, Abbruch- und Teilerstattungsfällen implementiert und mit Mollie-Testdaten nachgewiesen. `ACCEPTED` allein ist kein Geldeingang. | Technik + Payment-Verantwortlicher | OFFEN |
| 8 | **Echte Mollie-Abnahme:** Testmode für Karte/Klarna, signierte öffentliche Webhooks, Betrag/Währung/Bestellzuordnung, Abbruch, Duplikate und vorgesehene Capture-/Refund-Wege nachgewiesen. | Technik + Gründer | OFFEN |
| 9 | **Echter E-Mail-Versand:** mailbox.org für Bestellbestätigung und Double-Opt-in inklusive SMTP-Wiederholung getestet; Absender und `MAIL_FROM` gehören zusammen. | Technik | OFFEN |
| 10 | **Newsletter-Betrieb:** Vor erstem echten Versand Abmeldelink, Versandprozess, Protokollierung, Speicherfristen und Betroffenenprozess geprüft. Ohne diesen Nachweis bleibt der Newsletter deaktiviert. | Gründer + Datenschutzverantwortlicher | OFFEN |
| 11 | **Produktionsumgebung:** Hetzner DE, DNS für beide Domains, Caddy-TLS, `APP_URL`, `TRUSTED_PROXIES=CADDY_IP`, kein direkter App-/DB-Zugriff, genau eine App-Instanz je Umgebung und keine Mocks/Demo-Daten. | Technik | OFFEN |
| 12 | **Production-Security:** HSTS, Nonce-CSP, Security Header, Admin-Schutz und Login-/Checkout-/Newsletter-Limits über den echten Proxy getestet; IP-Spoofing über direkte Erreichbarkeit ausgeschlossen. | Technik | OFFEN |
| 13 | **Backup und Restore:** tägliche Backups nachweisbar gelaufen, verschlüsselte externe Kopie eingerichtet, tatsächlicher Restore von DB und Uploads auf dem Zielsystem oder einer isolierten Zielumgebung getestet. | Technik + Gründer | OFFEN |
| 14 | **Monitoring und Incident:** Uptime-Monitore und mailbox.org-Benachrichtigung nachweisbar ausgelöst; Admin-Zugang, Escalation und Verantwortliche dokumentiert. | Technik + Gründer | OFFEN |
| 15 | **Finanzen und Erstattungen:** steuerlich prüffähige Belegdaten, Auszahlungsprozess, nachträgliche Erstattungen/Korrekturen und Händlerabrechnung fachlich freigegeben. | Gründer + Steuerberatung | OFFEN |
| 16 | **Dokumentation:** Setup, Betrieb, Backup/Restore und Launch von einer nicht an der Entwicklung beteiligten Person ohne Agenten reproduziert; offene Fragen behoben. | Gründer + Testperson | OFFEN |
| 17 | **Finale Freigabe:** Alle Pflichtgates `OK` oder begründet `N/A`; Gründer unterschreibt Go/No-Go mit Datum, SHA und Evidence-Pfad. | Gründer | OFFEN |

## Launch-Runbook nach allen Gates

Erst nach Gate 17 und einer gesonderten Deployment-Freigabe:

1. **Freeze:** Den finalen vollen Commit-SHA festlegen, `main`-CI erneut grün abwarten und keine weiteren Features mischen.
2. **Sichern:** Aktuelles Production-Backup erstellen und den Status der externen Kopie sowie des Restores kontrollieren.
3. **Deployment:** Manuellen Workflow **Deploy production** mit diesem SHA und `confirm_production=true` starten; alternativ den dokumentierten, ausdrücklich freigegebenen Serverbefehl verwenden.
4. **Technische Smoke-Prüfung:** HTTPS und WWW-/Apex-Weiterleitung, HSTS/CSP/Header, Admin-Login, keine Mocks, keine Demo-Daten, korrekte Tour und Gebühren, Monitoring und Backup-Job kontrollieren.
5. **Fachliche Smoke-Prüfung:** Nur einen ausdrücklich genehmigten Testkauf mit vorab festgelegtem Zahlungs-, Capture- und Erstattungsweg durchführen und Evidence ablegen.
6. **Pilot-Freigabe:** Die sechs Pilot-Händler über Startzeit, Cutoff, Kommissionierlisten, Kühlkette und Incident-Kontakt informieren.
7. **Hypercare:** Fundstellen mit Schweregrad, Reproduktion und Evidence sammeln; Fixes nur über fokussierte Branches, Regressionstests und erneute Freigabe.

## Incident und Rollback

- Bei Zahlungs-, Datenschutz- oder Lieferkettenvorfällen zuerst den betroffenen Prozess stoppen und Gründer/Verantwortliche informieren; keine Beweise oder Kundendaten in Chat/Issues kopieren.
- Die App-Steuerung erfolgt über die dokumentierte Compose-Umgebung. Ein Code-Rollback allein macht bereits ausgeführte Datenbankmigrationen nicht rückgängig.
- Ein Restore verwendet ausschließlich das abgesicherte `scripts/restore.sh` nach gesonderter Freigabe, mit geprüftem Backup-Pfad und anschließender fachlicher Kontrolle. Die App bleibt bis dahin gestoppt.
- Mollie-Capture, Refund und Kundenkommunikation folgen dem vorher geprüften Incident-Prozess; es werden keine improvisierten produktiven Zahlungen oder Erstattungen ausgelöst.

## Freigabeprotokoll

| Rolle | Name | Entscheidung | Datum | SHA / Evidence |
| --- | --- | --- | --- | --- |
| Gründer | — | OFFEN | — | — |
| Technik | — | OFFEN | — | — |
| Rechtsprüfung | — | OFFEN | — | — |
| LMHV/Kühlkette | — | OFFEN | — | — |
| Steuer/Finanzen | — | OFFEN | — | — |

Die Launch-Entscheidung lautet aktuell **NO-GO**. Sie darf erst nach vollständigem Protokoll und ausdrücklicher Gründerfreigabe auf **GO** geändert werden.
