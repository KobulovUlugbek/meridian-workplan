# Meridian Workplan

Interaktives, KI-gestütztes Eigenprojekt für die Ressourcen- und Budgetplanung kleiner Agenturen: React, TypeScript, Vite, Node.js und SQLite.

Die öffentliche Demo führt alle Änderungen ausschließlich im lokalen Browser aus und verwendet fiktive Agentur-, Team- und Projektinformationen. Sie ist kein Kundenauftrag und kein produktiv eingesetztes SaaS. Die lokale API dient Entwicklungs- und Integrationszwecken; sie bindet bewusst ausschließlich an Loopback, besitzt keine Mehrbenutzer-Authentifizierung und darf nicht öffentlich exponiert werden.

[Öffentliche Live-Demo](https://kobulovulugbek.github.io/meridian-workplan/) · [Verifizierter CI-Lauf](https://github.com/KobulovUlugbek/meridian-workplan/actions/runs/52908938563)

![Dashboard der echten Browserdemo](docs/overview-1440.webp)

[Kapazitätsmatrix](docs/capacity.webp) · [Projektbudgets](docs/projects.webp) · [Zeiterfassung](docs/timesheet.webp) · [Mobile Ansicht](docs/overview-390.webp)

## Funktionen

- Wochenübersicht mit Kapazität, Überbuchungen, Zeitbuchungen und Budgetverbrauch
- Editierbare Ressourcenmatrix mit Projektzuweisungen, Stunden und Kapazitätsgrenzen
- Projektanlage, Status, Suche und Kostenübersicht
- Zeitbuchungen mit Tageslimit, Kostenberechnung und CSV-Export
- Clientseitige Persistenz oder optional separater REST-API-Modus mit SQLite und Versionskonflikterkennung
- Tastaturbedienbare Dialoge, responsive Layouts und horizontales Scrollen ausschließlich innerhalb breiter Tabellen

## Start

Node.js 24+.

```sh
npm ci
npm test
npm run typecheck
npm run build
npm run dev
```

Der lokale API-Modus wird separat gestartet:

```sh
npm run api
VITE_API_URL=http://127.0.0.1:8787 npm run dev
```

SQLite liegt standardmäßig in `meridian.sqlite`. CORS erlaubt ausschließlich die konfigurierte Entwicklungs-Origin; dies ersetzt keine Authentifizierung. Keine Produktivdaten verwenden.

## Qualität

Der CI-Lauf 52908938563 war erfolgreich: Typecheck, elf Domänen- und API-Tests, Produktionsbuild und Browser-Abläufe auf allen fünf Bildschirmgrößen. GitHub Pages wurde veröffentlicht. Screenshots stammen aus genau diesem CI-Lauf.

Domänen- und API-Tests prüfen die Stundenrechnung, Wochenzuordnung, Überbuchung, Budgetrechnung, Eingabevalidierung, Persistenz, Versionskonflikte und CSV-Export. GitHub Actions führt TypeScript-Prüfung, Tests, Produktionsbuild und Browser-Abläufe auf 320, 390, 768, 1024 und 1440 Pixel durch. Die Demo wird erst nach bestandenem CI veröffentlicht.

Weitere notwendige Arbeiten für einen Produktiveinsatz: Mandanten- und Benutzerberechtigungen, revisionssichere Buchungen, rollenbasierte Zugriffe, serverseitige Datenspeicherung mit Datenschutzkonzept, Backup/Restore, unabhängiger Security-Review und fachliche Abnahme.
