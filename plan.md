# Plan: Fixpunkt IT um Supportfunktionen erweitern

## Ziel und Umfang

Ergänzt die bestehende deutsche Fixpunkt-IT-Website um serverseitig gespeicherte Kontaktanfragen, unverbindliche Terminwünsche, ein Kundenportal für Tickets und Supportnachrichten, eigenständige Leistungsseiten sowie eine FAQ-/Wissensseite. Kunden melden sich mit Manus OAuth an. Kund:innen erhalten ohne zusätzlichen Mailanbieter keine automatischen E-Mails. Die Chat-Komponente ist ein asynchroner Supportkanal, kein garantierter Live- oder 24/7-Dienst. Terminwünsche werden erst nach manueller Bestätigung verbindlich.

## Technische Umsetzung

- Managed Server und MySQL-Datenbank einschalten; tRPC bleibt der API-Vertrag. Benutzer- und Admin-Autorisierung verwendet die vorhandene Manus-OAuth-Identität sowie die `users`-Tabelle und vorhandenen `protectedProcedure`/`adminProcedure`-Middleware.
- Drizzle-Schema/Migration ergänzen: Kontaktanfragen, Terminanfragen, Supporttickets und Ticketnachrichten. Jede private Datenabfrage wird auf den angemeldeten Nutzer beschränkt; Admin-Listen und Statusänderungen sind ausschließlich für `adminProcedure` erreichbar.
- Öffentliche Anfragen validieren und dauerhaft speichern; serverseitige Admin-Benachrichtigung kann über den Owner-Notification-Service erfolgen, ohne Kunden-E-Mail-Versand vorzutäuschen.
- Terminbuchung speichert gewünschte Daten/Zeiten als Anfragen mit Status „ausstehend“. Es werden keine Verfügbarkeiten oder bestätigte Buchungen behauptet, solange keine Admin-Bestätigung erfolgt.
- Kundenbereich: eigene Tickets und Nachrichten anzeigen, Tickets anlegen und asynchron darauf antworten. Adminbereich: Tickets und Anfragen einsehen, Status ändern und antworten.
- Separate, route-basierte Leistungsseiten mit eigenem Inhalt für Computerhilfe, Fernwartung, Netzwerk/WLAN, Geräteeinrichtung, digitale Sicherheit und IT-Betreuung; FAQ-/Wissensseite; Navigation und Routenmanifest synchronisieren.
- Kontaktdaten und Demo-Mailto-Verweise als austauschbare Beispielinhalte führen. Kein Anbieter für Transaktions-E-Mails, keine Echtzeit-Messaging-Infrastruktur und keine automatische Kalenderverfügbarkeit hinzufügen.

## Projektstruktur

- `client/src/pages/`: Startseite, Service-Detailroute(n), FAQ, Kundenportal und Adminbereich.
- `client/src/App.tsx`: öffentliche und geschützte Routen.
- `client/src/index.css`: responsive Gestaltung.
- `server/routers.ts` und neue Routermodule: Kontakt, Termin, Ticket/Chat und Adminoperationen.
- `server/db.ts`, `drizzle/schema.ts`, `drizzle/`: Datenzugriff, Schema und Migrationen.
- `client/public/manus-routes.json`: alle statischen und dynamischen öffentlichen Seitenrouten; APIs werden ausgeschlossen.
