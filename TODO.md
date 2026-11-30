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
