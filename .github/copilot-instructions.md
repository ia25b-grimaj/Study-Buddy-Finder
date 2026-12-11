# Regeln für KI-Tools in diesem Projekt

Dieses Repo gehört einem Scrum-Team von Lernenden (Informatiker/in EFZ, 2. Lehrjahr) im Modul M426. Das Team muss jede Zeile erklären können. Halte dich an diese Regeln:

## Stack (fix)

- Client: React mit Vite, JavaScript (kein TypeScript), Ordner `client/`
- Server: Node.js mit Express, ES-Module, Ordner `server/`
- Datenbank: SQLite über das eingebaute Modul `node:sqlite` (`DatabaseSync`), Schema in `server/src/db.js`
- Tests: eingebauter Test-Runner `node:test` mit `fetch`, Ordner `server/test/`
- **Keine neuen Frameworks oder Libraries** (kein Next.js, kein ORM, keine UI-Library, kein TypeScript), ausser das Team hat es entschieden und hier eingetragen.

## Aufbau einer Änderung

- Eine Story geht durch alle Schichten: Seite in `client/src/pages`, Route in `server/src/routes`, Tabelle in `server/src/db.js`, Test in `server/test`.
- Halte Änderungen klein: ein Task oder eine Story pro Änderung. Keine Änderungen an Dateien, die mit der Aufgabe nichts zu tun haben.
- Jede neue Route bekommt mindestens einen Test.
- Neue Tabelle oder Spalte: in `SCHEMA` in `server/src/db.js` und ein paar Zeilen Beispieldaten in `seed()`. Die Datei `app.db` nie ins Git. Weise darauf hin, dass alle danach `npm run db:reset` ausführen müssen.
- `npm test` und `npm run build` müssen danach ohne Fehler laufen.

## Code-Stil

- Einfacher, gut lesbarer Code vor cleverem Code. Kurze Funktionen, sprechende Namen.
- Kommentare auf Deutsch, dort wo ein Schritt nicht offensichtlich ist.
- SQL immer mit Platzhaltern (`?`), nie Werte in den SQL-String einsetzen.
- Keine Passwörter, Tokens oder Schlüssel im Code.

## Arbeitsweise

- Erkläre am Schluss kurz, was du geändert hast und warum, damit die Person es im Pull Request und im Review erklären kann.
- Frage nach, wenn eine Anforderung unklar ist. Erfinde keine Anforderungen, die nicht in der Story stehen.

## Teamregeln (vom Team ergänzen)

- …
