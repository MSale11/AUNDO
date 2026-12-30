# Betrieb, Deployment, Backup und Monitoring

## Verbindlicher Stand

Phase 6 liefert das reproduzierbare Deployment-Paket für Hetzner in Deutschland. Es enthält Produktions-Images, getrennte Staging-/Production-Services, Caddy, Deployment-Workflows, Backup-/Restore-Skripte und Uptime Kuma. **Ein echtes Server-, DNS-, TLS- oder Production-Deployment ist damit noch nicht erfolgt und erfordert eine gesonderte Freigabe mit den tatsächlichen Zugangsdaten.**

Die automatisierte CI prüft Compose, Caddy, den Produktions-Container, Migrationen, Admin-Provisioning ohne Demo-Daten sowie Backup, Retention und Restore mit Marker-Daten. Lokale Docker-Laufzeitaussagen werden nur gemacht, wenn Docker Engine und das Compose-Plugin tatsächlich verfügbar sind.

## Architektur

| Komponente | Production | Staging | Netz und Persistenz |
| --- | --- | --- | --- |
| Next.js | `app-production`, genau eine Instanz | `app-staging`, genau eine Instanz | Kein Host-Port; nur über Caddy erreichbar |
| Migration/Admin | `migrate-production` | `migrate-staging` | Läuft vor dem App-Start; kein Demo-Seed |
| PostgreSQL 16 | eigene Datenbank | eigene Datenbank | Kein Host-Port; benanntes Volume |
| Produkt-Uploads | `/data/uploads` | `/data/uploads` | Getrennte benannte Volumes |
| Caddy | `sales-fce.de` | `staging.sales-fce.de` | Öffentlich nur Ports 80/443; automatisches HTTPS |
| Uptime Kuma | gemeinsame Instanz | gemeinsame Instanz | Admin nur über `127.0.0.1:3001` auf dem Server |

Die Rate-Limits bleiben prozesslokal. **Pro Umgebung ist genau eine App-Instanz zulässig; horizontales Skalieren erfordert eine neue Architekturentscheidung.** Production und Staging haben getrennte Prozesse, Datenbanken und Uploads und teilen keine Rate-Limit-Zähler oder Fachdaten.

`Dockerfile` besitzt die Targets `development`, `migration`, `build` und `production`. Das lokale `compose.yaml` verwendet ausdrücklich `development`. Das Produktionsimage basiert auf dem Next.js-Standalone-Build und läuft als nicht privilegierter Benutzer `nextjs`. Build-time Mock-Werte existieren nur in der Build-Stage; das Deployment-Skript verlangt zur Laufzeit `PAYMENT_PROVIDER=mollie`, `MAIL_TRANSPORT=smtp` und `ALLOW_MOCK_SERVICES=false`.

## Voraussetzungen auf dem Hetzner-Server

- Docker Engine mit Compose-Plugin in einer Version, die `name`, `service_completed_successfully` und Healthcheck-Abhängigkeiten unterstützt.
- DNS-Einträge für `sales-fce.de` und `staging.sales-fce.de` auf den Server; eingehend Ports 80 und 443/tcp sowie 443/udp für Caddy.
- SSH-Zugang mit Schlüssel, eingeschränkter Benutzer und Docker-Berechtigung. Keine Passwort-Authentifizierung für den Deployment-Benutzer.
- Server-Zeitzone `Europe/Berlin` für den späteren Cron-Zeitplan; Backup-Dateinamen verwenden unabhängig davon UTC.
- Ausreichend Speicher für zwei PostgreSQL-Volumes, Uploads, Caddy-Zertifikate, Uptime Kuma und Backups.

Der Standard-Proxy-Bereich ist `10.23.240.0/24` mit Caddy unter `10.23.240.2`. Vor der Installation prüfen, dass das Subnetz auf dem Server nicht bereits verwendet wird. Bei Abweichung `PROXY_SUBNET` und `CADDY_IP` gemeinsam ändern; Caddy-IP muss im Subnetz liegen.

## Umgebungsdateien einrichten

Die Vorlagen werden **nicht** in ein Release kopiert. Auf dem Server liegen sie getrennt unter `/opt/sales-fce/shared`:

```bash
sudo install -d -m 700 -o "$USER" -g "$USER" /opt/sales-fce/shared /opt/sales-fce/releases
install -m 600 .env.deploy.example /opt/sales-fce/shared/.env.deploy
install -m 600 .env.production.example /opt/sales-fce/shared/.env.production
install -m 600 .env.staging.example /opt/sales-fce/shared/.env.staging
```

Die Dateien anschließend lokal auf dem Server mit einem sicheren Editor vervollständigen. Niemals echte Werte in Chat, Git oder CI-Logs kopieren.

| Datei | Pflichtangaben |
| --- | --- |
| `.env.deploy` | Zwei unterschiedliche URL-sichere PostgreSQL-Passwörter mit 16–128 Zeichen, beide Domains, echte ACME-E-Mail, freies Proxy-Subnetz und Caddy-IP |
| `.env.production` | `APP_URL=https://sales-fce.de`, eigene Secrets, Production-Mollie-Zugang, mailbox.org und echte Absenderadresse |
| `.env.staging` | `APP_URL=https://staging.sales-fce.de`, eigene Secrets, Mollie-Testzugang und mailbox.org-Testversand |

Für beide Laufzeitdateien gilt:

- `TRUSTED_PROXIES` muss exakt `CADDY_IP` entsprechen.
- `BETTER_AUTH_SECRET` benötigt mindestens 32 Zeichen; Admin-E-Mail und ein starkes Passwort mit 12–128 Zeichen sind erforderlich.
- `MOLLIE_API_KEY` und `MOLLIE_WEBHOOK_SECRET` sowie SMTP-Benutzer, SMTP-Passwort und `MAIL_FROM` dürfen nicht leer oder Platzhalter sein.
- `MOCK_MAIL_OUTBOX_PATH` bleibt leer; `ALLOW_MOCK_SERVICES=false`, `PAYMENT_PROVIDER=mollie` und `MAIL_TRANSPORT=smtp` werden vom Deployment-Skript erzwungen.
- Datenbankpasswörter verwenden nur Buchstaben, Ziffern, `_` oder `-`, damit die Compose-`DATABASE_URL` gültig bleibt.

`scripts/deploy.sh` prüft diese Werte, ohne sie auszugeben, setzt die Dateirechte auf `0600` und führt `docker compose config --quiet` aus. Niemals `docker compose config` ohne `--quiet` in einem geteilten Log ausführen, da dabei Umgebungswerte sichtbar werden können.

## GitHub für Deployments konfigurieren

Unter **Settings → Variables and secrets → Actions** werden benötigt:

| Name | Typ | Inhalt |
| --- | --- | --- |
| `DEPLOY_HOST` | Variable | DNS-Name oder IPv4 des Servers |
| `DEPLOY_USER` | Variable | SSH-Benutzer mit Docker- und Dateirechten |
| `DEPLOY_PATH` | Variable | Absoluter Installationspfad, beispielsweise `/opt/sales-fce` |
| `DEPLOY_PORT` | Variable, optional | SSH-Port, Standard `22` |
| `DEPLOY_SSH_KEY` | Secret | Privater Deployment-Schlüssel; zugehöriger Public Key liegt auf dem Server |
| `DEPLOY_HOST_KEY` | Secret | Vorab verifizierter Public-Host-Key als vollständige `known_hosts`-Zeile |

Den Host-Key über die Hetzner-Konsole oder einen anderen unabhängig verifizierten Weg übernehmen, nicht ungeprüft per `ssh-keyscan`. Auf dem vertrauenswürdigen Server kann die öffentliche Zeile so erzeugt werden:

```bash
printf '%s %s\n' "deploy-host.example" "$(awk '{print $1" "$2}' /etc/ssh/ssh_host_ed25519_key.pub)"
```

`deploy-host.example` durch den tatsächlichen Hostnamen ersetzen. Der Workflow verwendet anschließend `StrictHostKeyChecking=yes`. Die GitHub-Environments `staging` und `production` können zusätzlich mit Required Reviewers geschützt werden; Production sollte mindestens eine manuelle Freigabe erfordern.

## Deployment-Ablauf

### Staging

Nach einem Push auf `main` muss der komplette Workflow **CI** erfolgreich sein. `Deploy staging` startet erst danach und verwendet exakt dessen `head_sha`. Der Workflow und Production verwenden dieselbe Concurrency-Gruppe, damit sich Deployments nicht überschneiden.

### Production

Production wird niemals automatisch deployed:

1. In GitHub Actions **Deploy production** manuell starten.
2. Vollen 40-stelligen Commit-SHA eintragen und `confirm_production` ausdrücklich aktivieren.
3. Der Workflow prüft einen erfolgreichen Push-CI-Lauf für genau diesen SHA.
4. `deploy-remote.sh` und `deploy.sh` verlangen zusätzlich `CONFIRM_DEPLOY=production`.

Das Remote-Skript erzeugt `/opt/sales-fce/releases/<sha>`, überträgt ausschließlich den Git-Inhalt dieses Commits, aktualisiert den Symlink `/opt/sales-fce/current` und startet das Deployment mit den gemeinsamen Env-Dateien unter `/opt/sales-fce/shared`. Alte Releases werden nicht automatisch gelöscht.

Ein manueller Lauf auf dem Server erfolgt aus dem Release-Verzeichnis:

```bash
cd /opt/sales-fce/current
ENV_DIR=/opt/sales-fce/shared ./scripts/deploy.sh staging
CONFIRM_DEPLOY=production ENV_DIR=/opt/sales-fce/shared ./scripts/deploy.sh production
```

Der Production-Befehl ist erst nach gesonderter Freigabe auszuführen. Bei vorhandener Production-Datenbank startet das Skript PostgreSQL, wartet auf Health und erstellt **vor** Migration oder App-Update ein zusätzliches Backup. Schlägt ein Healthcheck fehl, werden die letzten Servicelogs ausgegeben; ein automatischer Rollback wird nicht behauptet.

## Tägliche Backups und Retention

`scripts/backup.sh` sichert standardmäßig Staging und Production, optional nur eine ausdrücklich genannte Umgebung:

```bash
cd /opt/sales-fce/current
ENV_DIR=/opt/sales-fce/shared \
BACKUP_DIR=/var/backups/sales-fce \
BACKUP_RETENTION_DAYS=14 \
./scripts/backup.sh staging production
```

Pro Umgebung und UTC-Zeitstempel entsteht ein Verzeichnis mit:

- `database.dump` im PostgreSQL-Custom-Format,
- `uploads.tar.gz` für sämtliche Produkt-Uploads,
- `SHA256SUMS` für beide Dateien.

Das Backup-Verzeichnis liegt außerhalb des Repositories, wird mit `0700` und Dateien mit `0600` angelegt. Nach einem erfolgreichen Backup entfernt die Retention ältere Zeitstempel-Verzeichnisse; Standard sind 14 Tage, erlaubt sind 1–3650 Tage. Ein fehlgeschlagener neuer Backup-Versuch wird nicht als erfolgreicher Stand stehen gelassen.

Für täglich 02:17 Uhr kann nach Prüfung des Server-Cron-Dienstes folgender Eintrag in `/etc/cron.d/sales-fce-backup` verwendet werden:

```cron
17 2 * * * root cd /opt/sales-fce/current && ENV_DIR=/opt/sales-fce/shared BACKUP_DIR=/var/backups/sales-fce BACKUP_RETENTION_DAYS=14 /opt/sales-fce/current/scripts/backup.sh staging production >> /var/log/sales-fce-backup.log 2>&1
```

Logrotation für `/var/log/sales-fce-backup.log` einrichten. Die Backups liegen standardmäßig auf demselben Server und schützen nicht vor dessen Totalverlust. Vor Launch ist eine separat freigegebene, verschlüsselte externe Kopie einschließlich Rückübertragungs-Test erforderlich.

## Restore und Restore-Test

**Ein Restore mit Standardwerten verwirft die bestehende Zieldatenbank und leert das Upload-Volume.** Deshalb sind zwei Bestätigungen Pflicht:

```bash
cd /opt/sales-fce/current
CONFIRM_RESTORE=production \
RESTORE_ALLOW_DESTRUCTIVE=true \
ENV_DIR=/opt/sales-fce/shared \
./scripts/restore.sh production /var/backups/sales-fce/production/<UTC-ZEITSTEMPEL>
```

Dieser Befehl darf nur nach gesonderter Freigabe und mit doppelt geprüftem Backup-Pfad ausgeführt werden. Das Skript:

1. prüft Pfade und SHA-256-Summen,
2. stoppt die App und startet PostgreSQL,
3. legt die Zieldatenbank neu an und importiert den Dump,
4. prüft das Upload-Archiv in einem temporären Verzeichnis, bevor es das Zielvolume ersetzt,
5. lässt die App bewusst gestoppt.

Danach Fachdaten, Admin-Zugang und Uploads kontrollieren und erst anschließend mit dem freigegebenen Deployment-Befehl starten. Für einen isolierten Test können `RESTORE_DATABASE_NAME` und `RESTORE_UPLOADS_VOLUME` auf temporäre Ziele gesetzt werden; auch dann stoppt das Skript die zugehörige App. Die CI verwendet diesen Weg mit einer Wegwerf-Datenbank, einem Wegwerf-Volume und nachweisbaren Marker-Daten. Retention wird dort ebenfalls mit einem künstlich gealterten Backup getestet.

## Uptime Kuma

Uptime Kuma ist nicht öffentlich über Caddy freigegeben. Der Container veröffentlicht ausschließlich `127.0.0.1:3001` auf dem Server. Der Admin ruft die Oberfläche über eine authentifizierte SSH-Session mit lokaler Portweiterleitung auf:

```bash
ssh -L 3001:127.0.0.1:3001 DEPLOY_USER@DEPLOY_HOST
```

Danach lokal `http://127.0.0.1:3001` öffnen, sofort ein eigenes starkes Admin-Passwort setzen und HTTPS-Monitore für Production und Staging anlegen. SMTP-Benachrichtigungen können über das eigene mailbox.org-Konto konfiguriert werden. Das Uptime-Kuma-Volume ist nicht Bestandteil des aktuellen Fach-Backups; Monitore und Benachrichtigungen sind zusätzlich zu dokumentieren.

## Betrieb und Grenzen

- Status und Logs ohne Ausgabe der Env-Dateien prüfen:

  ```bash
  ENV_DIR=/opt/sales-fce/shared docker compose \
    --env-file /opt/sales-fce/shared/.env.deploy \
    -f /opt/sales-fce/current/compose.production.yaml ps
  ```

- Vor jedem Production-Deployment Backup und Restore-Weg kontrollieren; Datenbankmigrationen können einen reinen Code-Rollback unwirksam machen.
- Caddy-Zertifikate und Uptime-Kuma-Konfiguration liegen in eigenen Volumes. Ein Verlust des Servers erfordert Neuaufsetzen, DNS/TLS-Prüfung und Restore der Fachdaten.
- Echte DNS-/TLS-Abnahme, Mollie-Testmode, mailbox.org-Versand, Monitoring-Benachrichtigung und ein Restore auf dem Zielsystem bleiben externe Abnahmegänge.
- Rechtstextprüfung, Klarna-Capture, LMHV-/Kühlketten-Absprache und externe Backup-Kopie bleiben für die späteren Freigaben offen. Die manuelle Abnahme wird in `docs/10-testwoche.md` protokolliert; verbindliche Launch-Gates stehen in `docs/11-launch.md`.
