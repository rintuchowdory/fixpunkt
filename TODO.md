# TODO

## Bereits umgesetzt

- [x] Deutsche Startseite mit klarer Positionierung und direkter Kontaktmöglichkeit. Die Website richtet sich an Privatpersonen, Selbstständige und kleine Unternehmen. Sie präsentiert IT-Support modern, vertrauenswürdig und verständlich und macht die Kontaktaufnahme sichtbar und einfach.
- [x] Leistungsübersicht. Die Website beschreibt Computerhilfe, Fernwartung, Netzwerk-Support, Geräteeinrichtung und grundlegende IT-Sicherheit verständlich und serviceorientiert.
- [x] Vertrauensbildende Darstellung. Angebot und Zielgruppen werden vertrauensbildend dargestellt.
- [x] Kontaktbereich mit Anfrageformular, das serverseitig validiert und Anfragen dauerhaft speichert; es wird keine automatische Kunden-E-Mail behauptet.

## Neu freigegebene Erweiterungen

- [x] Anfrageformular mit Serverversand. Formulardaten werden serverseitig validiert und dauerhaft in der Datenbank gespeichert. Eine erfolgreiche Anfrage wird als gespeichert bestätigt; ohne zusätzlichen Mailanbieter werden keine Kunden-E-Mails behauptet oder versandt.
- [x] Terminbuchung. Kund:innen können einen Terminwunsch absenden; Terminwünsche werden serverseitig gespeichert und bleiben bis zur manuellen Bestätigung unverbindlich.
- [x] Kundenbereich mit Tickets. Kund:innen melden sich mit Manus-Anmeldung an, sehen nur ihre eigenen Tickets und können Tickets erstellen sowie Supportnachrichten asynchron austauschen.
- [x] Separate Leistungsseiten. Für Computerhilfe, Fernwartung, Netzwerk/WLAN, Geräteeinrichtung, digitale Sicherheit und IT-Betreuung gibt es einzelne, inhaltlich passende Seiten mit Navigation und Kontaktmöglichkeit.
- [x] FAQ-/Wissensbereich. Besucher:innen können häufige Fragen und IT-Hinweise auf einer eigenen Seite lesen.
- [x] Chat/Live-Support. Der Supportkanal speichert Nachrichten als asynchrone Supportgespräche; er verspricht weder Echtzeitbeantwortung noch 24/7-Erreichbarkeit.
- [x] Adminbearbeitung. Autorisierte Administrator:innen können eingegangene Anfragen und Termine ansehen sowie Ticketstatus und Supportantworten verwalten.
- [x] Geschützte Datenzugriffe. Private Kunden- und Ticketdaten sind an den angemeldeten Nutzer gebunden; administrative Funktionen erfordern Adminrechte.

## Verifikation

- `pnpm check` und `pnpm build` erfolgreich.
- `/api/health`, das Routenmanifest und alle neuen Seitenrouten liefern HTTP 200.
- Additive Migration für `contact_requests`, `support_tickets` und `support_messages` angewendet; `pnpm db:migrate` anschließend ohne Fehler abgeschlossen.

## Technische Härtung (Dezember 2026)

- [x] Eingabevalidierung zentralisiert (`shared/validation.ts`): Kontrollzeichen entfernt, E-Mail normalisiert, Telefonnummer geprüft, Wunschtermin als echtes Datum im Zeitfenster jetzt bis +1 Jahr, harte Längenlimits. Zod-Fehler werden als ein lesbarer deutscher Satz plus `issues`-Liste zurückgegeben.
- [x] Rate Limiting pro Aufrufer (`server/_core/rateLimit.ts`): eigene Budgets für die öffentlichen Formulare (pro IP), für Ticket-Aktivität (pro Konto) und als grobes Netz für `/api`; Antwort 429 mit `Retry-After` und `X-RateLimit-*`.
- [x] Honeypot-Feld in Kontakt- und Terminformular; gefüllte Werte werden stillschweigend verworfen und protokolliert.
- [x] Workflow-Regeln für Tickets und Anfragen (`shared/ticketWorkflow.ts`): keine Nachrichten an geschlossene Tickets, Admin-Antwort setzt `waiting_customer`, Kundenantwort `in_progress`, Admin-UI bietet nur erlaubte Statuswechsel an.
- [x] Audit-Protokoll (`audit_log`) für Statuswechsel und Admin-Antworten inklusive Vorher/Nachher-Status, sichtbar im Adminbereich als „Letzte Änderungen“.
- [x] Sicherheitsheader, deaktiviertes `X-Powered-By`, JSON-Bodylimit auf 2 MB reduziert, JSON-404 für unbekannte `/api`-Pfade.
- [x] Strukturierte JSON-Logs mit `requestId`, `X-Request-Id`-Antwortheader, interne Fehler serverseitig mit Ursache protokolliert und im Browser generisch maskiert.
- [x] `/api/health` mit Uptime, Version und Datenbank-Latenz; `/api/ready` liefert 503 ohne Datenbank.
- [x] Datenbank-Indizes für alle Support-Listen und Audit-Tabelle (`drizzle/0002_support_hardening.sql`), Migration von Hand gepflegt, da seit 0001 kein Snapshot existiert.
- [x] 51 Tests (Rate Limiter, Workflow, Validierung, Header/Log-Redaktion) und GitHub-Actions-CI für Typecheck, Tests und Build.
- [x] Dockerfile als zweistufiger Build mit unprivilegiertem Benutzer und Healthcheck.
- [x] SEO-Grundlagen: `robots.txt`, `sitemap.xml`, Titel/Description/Canonical pro Route, `noindex` für Portal und Verwaltung.

### Verifikation

- `pnpm check`, `pnpm test` (51 Tests) und `pnpm build` erfolgreich.
- Lokaler Smoke-Test des Production-Builds: `/api/health` 200, `/api/ready` 503 ohne Datenbank, unbekannte `/api`-Pfade 404 als JSON, Sicherheitsheader gesetzt.
- Rate Limit live geprüft: vierte Formularanfrage bei `FORM_RATE_LIMIT_MAX=3` liefert 429; Honeypot-Anfrage wird angenommen und nicht gespeichert.
- Validierungsfehler live geprüft: ungültiger Wunschtermin liefert 400 mit deutschem Klartext; fehlende Datenbank liefert 500 mit generischer Meldung und `requestId`, Ursache steht im Log.
- [x] Abhängigkeiten gehärtet: `vitest` 2.1.9 → 5.1.2, pnpm 10.18.0 → 10.34.9, gezielte `pnpm.overrides` für `tar`, `postcss`, `browserslist`, `rollup`, `source-map-js`, `picomatch`, `uuid` und `mdast-util-to-hast`. Ergebnis: 73 Advisories (4 kritisch, 30 hoch) → 4 (0 kritisch, 0 hoch, 2 moderat, 2 niedrig); produktiv nur noch 2 niedrige.
- [x] CI prüft zusätzlich `pnpm audit --prod --audit-level high` blockierend, die Vollbaum-Prüfung bleibt informativ.
- [x] CI-Workflow und Härtungs-Commit nach GitHub gepusht (`main`), Workflow „CI“ läuft dort grün.
- [x] Vercel-Adapter: `app.ts` als Default-Export (Vercel erkennt die Express-App und bündelt sie in eine Function), `server/_core/app.ts` als gemeinsame Routentabelle für Prozess- und Function-Betrieb, `vercel.json` mit Build-Befehl, SPA-Fallback und statischen Sicherheitsheadern, `pnpm build:vercel` kopiert `dist/public` nach `public/`. Lokal geprüft: Function-Handler liefert `/api/health` 200 mit Headern, unbekannte API-Pfade 404 als JSON, `/api/ready` 503 ohne Datenbank.
- [ ] Vercel-Deployment selbst: der hinterlegte `VERCEL_TOKEN` wird von der API als ungültig abgelehnt (403 `invalidToken`), Projekt konnte nicht angelegt werden.
