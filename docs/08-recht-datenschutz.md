# Recht, Datenschutz und Security

## Stand und verbindliche Grenze

Phase 5 stellt technische Bausteine und klar gekennzeichnete Rechtstext-Vorlagen bereit. Die Seiten `/impressum`, `/datenschutz` und `/agb` enthalten weiterhin Platzhalter wie `[ANGABEN ERGÄNZEN]` und `[PRÜFEN DURCH ANWALT]`. Sie sind **nicht freigegeben für den Live-Gang** und ersetzen keine anwaltliche oder steuerliche Prüfung.

Vor Launch müssen insbesondere Anbieter- und Kontaktdaten, Vertragsschluss, Preise und Steuerangaben, Lieferung, Widerruf inklusive Belehrung und Musterformular, Gewährleistung, Speicherfristen, Betroffenenrechte sowie die erforderlichen Vertragsdaten mit Hetzner, mollie und mailbox.org vervollständigt und geprüft werden.

## Rechtstext-Seiten

| Route | Inhalt | Offener Punkt vor Live-Gang |
| --- | --- | --- |
| `/impressum` | Anbieter, Kontakt, Register-/Steuerangaben, inhaltlich Verantwortlicher und Streitbeilegung als Vorlage | Alle Platzhalter ersetzen oder nach Prüfung entfernen |
| `/datenschutz` | Verantwortlicher, Hosting, Bestellung, Zahlung, E-Mail, lokale Speicherung, Newsletter und Betroffenenrechte | Rechtsgrundlagen, Empfänger, Speicherdauer, Kontaktwege und Auftragsverarbeitung ergänzen |
| `/agb` | Verkäuferrolle, Bestellschluss, Vertragsschluss, Preise, Zahlung, Lieferung, Widerruf und Haftung als Vorlage | Vollständige anwaltliche Prüfung; Widerrufsbelehrung und Musterformular ergänzen |

Jede Seite zeigt einen deutlich sichtbaren Prüfungshinweis. Die Texte werden versioniert; Änderungen werden im folgenden Rechtstext-Log festgehalten.

### Rechtstext-Log

| Datum | Änderung | Status |
| --- | --- | --- |
| 2026-12-29 | Initiale Impressum-, Datenschutz- und AGB-Vorlagen in Phase 5 | Platzhalter vorhanden; anwaltliche Prüfung ausstehend |

## Consent und lokale Speicherung

Der `ConsentBanner` blockiert die Seiteninteraktion bis zur Auswahl „Nur notwendige“ oder „Alle akzeptieren“. Vor der Auswahl werden keine optionalen Cookies, Analyse-Werkzeuge oder externen Dienste geladen. Derzeit sind keine Analyse- oder Marketing-Werkzeuge eingebaut; „Alle akzeptieren“ aktiviert daher keinen zusätzlichen Dienst.

Die Auswahl liegt ausschließlich lokal im Browser unter `sales-fce-consent-v1`:

```json
{
  "version": 1,
  "choice": "necessary",
  "updatedAt": "2027-01-01T00:00:00.000Z"
}
```

`choice` ist `necessary` oder `all`. Ungültige oder unvollständige Datensätze werden verworfen und der Banner erneut angezeigt. Der Warenkorb verwendet weiterhin `sales-fce-cart-v1`; die Admin-Anmeldung verwendet eine technisch notwendige Session.

Es gibt noch kein serverseitiges Consent-Protokoll. Bevor optionale Dienste hinzugefügt werden, sind deren konkrete Speicherzwecke, eine widerrufbare Auswahl und die rechtlich erforderliche Nachweisführung separat zu planen und freizugeben.

## Newsletter mit Double-Opt-in

### Ablauf

1. `POST /api/newsletter` normalisiert die Adresse durch Trimmen und Kleinschreibung und validiert sie auf höchstens 254 Zeichen sowie eine einfache E-Mail-Form.
2. Die Antwort ist bewusst generisch: `Wenn die Adresse registriert werden kann, erhältst du in Kürze eine E-Mail mit einem Bestätigungslink.` Dadurch verrät die Antwort nicht, ob eine Adresse bereits bestätigt registriert ist.
3. Für eine neue oder erneut anzumeldende Adresse erzeugt der Server 32 Zufallsbytes als Base64URL-Token. Ausschließlich sein SHA-256-Hash wird in `NewsletterSubscriber.tokenHash` gespeichert; der Roh-Token steht nur im Bestätigungslink.
4. Der Link unter `/newsletter/bestaetigen?token=…` ist 24 Stunden gültig. Der Versand erfolgt über die konfigurierte E-Mail-Strecke, produktiv über mailbox.org/SMTP.
5. Die Bestätigung ändert atomar nur einen passenden `PENDING`-Datensatz mit gültigem Hash und Ablaufzeitpunkt auf `CONFIRMED`. Dabei werden `confirmedAt` gesetzt und Hash sowie Ablaufzeitpunkt auf `null` gesetzt. Derselbe Link ist damit nicht erneut verwendbar.
6. Abgelaufene, unbekannte, bereits verwendete oder anderweitig ungültige Token zeigen `Bestätigungslink ungültig` und ändern den Datensatz nicht.

Mögliche Status sind `PENDING`, `CONFIRMED` und `UNSUBSCRIBED`. Eine erneute Anmeldung bei `PENDING` oder `UNSUBSCRIBED` ersetzt das Token; bei bereits `CONFIRMED`-Adressen wird kein neuer Versand ausgelöst. Schlägt der E-Mail-Versand fehl, antwortet die API mit 502; ein vorhandener ausstehender Datensatz kann durch eine spätere Anmeldung mit einem neuen Token überschrieben werden.

Ein öffentlicher Newsletter-Versand und eine Abmeldefunktion sind noch nicht implementiert. Vor dem ersten echten Newsletter werden Abmeldelink, Versandprozess, Protokollierung und Speicherfristen benötigt und rechtlich zu prüfen.

### Test-Outbox

`MAIL_TRANSPORT=mock` benötigt zusätzlich `ALLOW_MOCK_SERVICES=true`. Mit `MOCK_MAIL_OUTBOX_PATH` kann eine lokale JSON-Lines-Datei als Outbox festgelegt werden. CI verwendet `/tmp/sales-fce-mock-mail.jsonl`; Playwright liest daraus den Bestätigungslink und prüft Bestätigung, Einmalverwendung und Ablauf.

Die Outbox enthält E-Mail-Adressen und bei Newsletter-Nachrichten den Roh-Token im Link. Sie ist deshalb wie ein Secret zu behandeln, nur lokal/ephemer einzusetzen und nach Tests zu löschen. Die Datei wird im Append-Modus mit Dateirechten `0600` angelegt. Für Produktion ist der Mock-Versand deaktiviert.

## Security Header und Content Security Policy

`src/middleware.ts` erzeugt pro Request eine neue Nonce. Die Root-Layout-Route rendert dynamisch, damit Next.js und das Inline-Script zur Warenkorbleerung dieselbe Request-Nonce erhalten. Die produktive CSP verwendet für Scripts `'self'`, die Nonce und `'strict-dynamic'`, nicht `unsafe-inline`. Styles verwenden produktiv ebenfalls die Nonce. Nur die Entwicklungsumgebung erlaubt zusätzlich `'unsafe-eval'` für Scripts und `'unsafe-inline'` für Styles.

Weitere Direktiven sind unter anderem `default-src 'self'`, `connect-src 'self'`, `img-src 'self' blob: data:`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'` und `upgrade-insecure-requests`. API-, statische Next.js- und Image-Pfade sind vom Nonce-Middleware-Matcher ausgenommen.

Zusätzlich setzt die Anwendung:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `X-DNS-Prefetch-Control: off`
- ausschließlich in Produktion: `Strict-Transport-Security: max-age=31536000`

HSTS wird erst mit dauerhaft korrektem HTTPS produktiv wirksam. Eine Aufnahme in Browser-Preload-Listen ist nicht konfiguriert und nicht Bestandteil dieser Phase.

## Rate-Limits

| Endpunkt | Limit | Umsetzung und Zeitpunkt |
| --- | --- | --- |
| `POST /api/auth/sign-in/email` | 5 Anfragen / 60 Sekunden | Atomares In-Memory-Limit von Better Auth vor der Credential-Prüfung |
| `POST /api/checkout` | 30 Anfragen / 60 Sekunden | Eigener Fixed-Window-Limiter vor JSON-Parsing, Preisberechnung und Zahlungsarbeit |
| `POST /api/newsletter` | 5 Anfragen / 60 Sekunden | Eigener Fixed-Window-Limiter vor JSON-Parsing, Datenbankzugriff und E-Mail-Versand |

Überschreitungen antworten mit HTTP 429 und `Retry-After` in Sekunden. Die Auth-Route übernimmt dazu den von Better Auth gelieferten `X-Retry-After`-Wert in den Standardheader. Checkout und Newsletter liefern zusätzlich den Code `RATE_LIMITED`; den Fehlerbody des Logins bestimmt Better Auth. Die eigenen Limits verwenden einen injizierbaren, prozesslokalen Fixed-Window-Store mit Bereinigung abgelaufener Einträge. Better Auth verwendet ebenfalls Speicher im Prozess.

**Grenze:** Die Zähler gelten nur pro Anwendungsprozess. Ein Neustart setzt sie zurück; mehrere Instanzen teilen sie nicht. Der MVP betreibt deshalb genau eine Anwendungsinstanz. Eine verteilte Begrenzung erfordert eine spätere ausdrückliche Architekturentscheidung; Redis wird nicht stillschweigend eingeführt.

## Client-IP und vertrauenswürdige Proxies

`TRUSTED_PROXIES` enthält eine kommagetrennte Liste exakter IP-Adressen oder CIDR-Bereiche. Der Standard ist `127.0.0.1`; ungültige Einträge führen beim Start zu einem Fehler. Login und eigene Limits verwenden dieselbe Auswertung der Better-Auth-Core-Bibliothek.

Die `x-forwarded-for`-Kette wird von rechts nach links gelesen. Vertrauenswürdige Proxy-Hops werden übersprungen; die erste nicht vertrauenswürdige Adresse ist der Client. IPv6-Clients werden für die Limit-Zuordnung auf ihr `/64`-Netz normalisiert. Ohne vertrauenswürdige IP verwenden die eigenen Limits einen gemeinsamen `unknown`-Bucket statt unbegrenzt zuzulassen.

Für Produktion muss `TRUSTED_PROXIES` auf die tatsächliche Caddy-/Reverse-Proxy-Adresse oder einen eng begrenzten Proxy-Bereich gesetzt werden. Der Anwendungsserver darf nicht direkt öffentlich erreichbar sein: Nur der Reverse Proxy darf die App erreichen und weitergeleitete Header setzen. Andernfalls kann ein Client seine IP über `x-forwarded-for` fälschen und Limits umgehen. Phase 6 muss diese Netztrennung und den konkreten Proxy-Eintrag in der Deployment-Dokumentation festlegen und testen.

## Verifikation

- Unit-Tests prüfen Consent-Parsing, Token-Erzeugung und -Hashing, E-Mail-Texte, Mock-Outbox, Fixed Windows, `Retry-After`, Proxy-Ketten, CIDR und IPv6-Normalisierung.
- Playwright prüft blockierenden Consent, fehlende externe Requests vor der Auswahl, Persistenz, Rechtstext-Marker, vollständigen Double-Opt-in inklusive Einmal-Token, abgelaufene Token, Security Header/Nonce sowie 429-Verhalten für Login, Checkout und Newsletter.
- Limit-Tests verwenden je Lauf eine eigene IPv6-Dokumentationsadresse aus `2001:db8::/32`, damit normale Tests und CI-Wiederholungen nicht denselben Zähler belegen.
- CI führt die Tests mit ephemerem PostgreSQL 16 und Chromium aus. Eine lokale E2E-Aussage ist nur bei verfügbarer migrierter/geseedeter Datenbank und Chromium möglich.

## Offene Abnahme vor Live-Gang

- Alle Rechtstext-Platzhalter ersetzen; Impressum, Datenschutz, AGB, Widerruf und steuerliche Angaben anwaltlich beziehungsweise steuerlich prüfen.
- Speicherfristen, Löschkonzept, Betroffenenprozess und erforderlichen Auftragsverarbeitungsverträge dokumentieren.
- Newsletter-Abmeldung und echten Versandprozess ergänzen und testen; Consent-Nachweis prüfen, sobald optionale Dienste hinzukommen.
- Echten mailbox.org-Versand und Mollie-Testmode einschließlich Webhook separat abnehmen.
- Produktionsproxy, `TRUSTED_PROXIES`, ausschließlichen App-Zugriff über Caddy und die Single-Instance-Grenze der Rate-Limits anhand von `docs/09-betrieb.md` auf dem Zielsystem verifizieren.
- Das in Phase 6 vorbereitete Backup-/Restore-Konzept und Monitoring real abnehmen, eine externe Backup-Kopie einrichten sowie die vollständige Launch-Checkliste in Phase 7 abschließen.
