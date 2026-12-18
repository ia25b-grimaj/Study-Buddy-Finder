# Study Buddy Finder · Team [Name]

M426 Software mit agilen Methoden entwickeln, BZZ.

| | |
|---|---|
| Miro-Board | https://miro.com/app/board/uXjVEG9e-rE=/ |
| Demo-URL (ab Sprint 2) | [Link eintragen] |
| Team | D (J.G, I.G, S.H, C.F)|

## Starten

Voraussetzung: **Node.js 22.13 oder neuer** (empfohlen: aktuelle LTS-Version von nodejs.org). Prüfen mit `node -v`.

```bash
npm install     # einmal nach dem Klonen und nach jedem Pull mit neuen Paketen
npm run dev     # startet Server (Port 3001) und Client (Port 5173)
```

Dann im Browser http://localhost:5173 öffnen. Sie sehen die Beispielseite «Fächer».

| Befehl | Was er tut |
|---|---|
| `npm run dev` | Entwicklung: Server und Client mit automatischem Neuladen |
| `npm test` | Tests des Servers (`server/test`) |
| `npm run build` | baut den Client nach `client/dist` |
| `npm run db:reset` | löscht die lokale Datenbank. Beim nächsten Start entsteht sie neu mit den Beispieldaten |
| `npm start` | Produktion: Express liefert API und gebauten Client auf einem Port aus |

## Aufbau

```
client/              React (Vite)
  src/App.jsx        Startseite
  src/pages/         eine Datei pro Seite, z. B. Subjects.jsx
server/              Express + SQLite
  src/app.js         Routen einhängen
  src/routes/        eine Datei pro Bereich, z. B. subjects.js
  src/db.js          Tabellen (SCHEMA) und Beispieldaten (Seed)
  test/              ein Test pro Route
  scripts/           Hilfsskripte, z. B. reset-db.js (npm run db:reset)
```

**Eine Story geht durch alle Schichten:** Seite oder Formular in `client/src/pages`, Route in `server/src/routes`, Tabelle in `server/src/db.js`, Test in `server/test`. Die Beispielseite «Fächer» zeigt das an einem kleinen Fall. Sie dürfen sie ändern oder löschen.

## Datenbank

Die Datenbank ist eine SQLite-Datei (`server/data/app.db`). Sie ist **nicht im Git** (siehe `.gitignore`):

- Jede Person hat ihre eigene `app.db` mit eigenen Testdaten. Was Sie lokal eintippen, gehört Ihnen.
- Eine Datenbankdatei ist binär. Git kann zwei Versionen davon nicht zusammenführen. Im Team gäbe das bei fast jedem Pull einen Konflikt.
- Echte Namen oder Passwörter blieben in der Git-Geschichte, auch wenn man die Datei später löscht.

**Was das Team teilt, steht im Code in `server/src/db.js`:**

| Was | Wo | Kommt zu den anderen über |
|---|---|---|
| Tabellen und Spalten | `SCHEMA` | Git (Pull Request) |
| Beispieldaten für alle, z. B. für die Demo | `seed()` und die `SEED_…`-Listen | Git (Pull Request) |
| Eigene Testdaten | Ihre `app.db` | gar nicht, sie bleiben lokal |

Braucht das Team bestimmte Daten auf allen Laptops (z. B. drei Profile für das Review), ergänzen Sie die Beispieldaten in `db.js`. Eine Story mit einer neuen Tabelle bringt am besten gleich ein paar Zeilen Beispieldaten mit.

**Nach einem Pull, der `db.js` ändert:**

```bash
npm run db:reset   # Server vorher mit Ctrl + C stoppen
npm run dev
```

Warum: `CREATE TABLE IF NOT EXISTS` legt nur fehlende Tabellen an. Eine neue Spalte in einer bestehenden Tabelle kommt nicht in eine alte `app.db`. Typische Fehlermeldung: `no such column` oder `no such table`. Nach dem Reset sind Ihre eigenen Testdaten weg, die Beispieldaten sind wieder da.

Braucht jemand ausnahmsweise genau Ihre Daten, z. B. um einen Fehler nachzustellen: Schicken Sie die Datei `app.db` direkt (Teams, USB-Stick). Besser noch: Machen Sie aus den Daten, die den Fehler auslösen, Beispieldaten oder einen Test.

## Git-Setup (einmal pro Laptop)

```bash
git config --global user.name "Vorname Nachname"
git config --global user.email "ihre-adresse@example.com"   # die E-Mail Ihres GitHub-Kontos
```

Ihr richtiger Name ist wichtig: Die Commits zählen als Nachweis für die LB02.

## So arbeiten wir

- **Nie direkt auf `main`.** Pro Task oder Story ein eigener Branch, z. B. `12-profil-anlegen`.
- Änderungen kommen über einen **Pull Request** auf `main`. Füllen Sie die Vorlage aus (Story-Nr., KI-Einsatz, DoD).
- Eine andere Person aus dem Team macht das **Review**. Erst danach wird gemergt.
- Kleine Pull Requests sind besser als grosse. Ein PR = ein Task oder eine Story.
- Die CI (GitHub Actions) prüft jeden PR: `npm test` und `npm run build` müssen grün sein.

## KI-Tools

KI ist erlaubt. Die Projektregeln für KI-Tools stehen in `AGENTS.md` (Codex, Cursor, Claude Code und andere) und `.github/copilot-instructions.md` (GitHub Copilot). Passen Sie beide an, wenn Ihr Team neue Regeln beschliesst.

Was Sie mit KI erstellen, verantworten Sie. Sie müssen es erklären können (Definition of Done).

## Deployment (ab Sprint 2)

In Sprint 1 läuft die App lokal. Ab Sprint 2 gehört «läuft auf der Demo-URL» zur Definition of Done. Das Einrichten ist ein Task in einer Story, nicht eine eigene Story.

1. Auf render.com mit dem GitHub-Konto anmelden.
2. «New → Blueprint» wählen und dieses Repo verbinden. Render liest `render.yaml`.
3. Render baut und startet die App. Jeder Merge auf `main` wird danach automatisch ausgeliefert.
4. Die Demo-URL oben in diesem README eintragen.

Wichtig zu wissen:
- Auf Render wird die SQLite-Datei bei jedem Deploy und Neustart neu angelegt. Es sind dann nur die Beispieldaten aus `db.js` da. Für Demos genügt das.
- Die Gratis-Instanz schläft ein, wenn niemand sie nutzt. Rufen Sie die URL vor dem Review einmal auf.
- Keine Passwörter oder Schlüssel ins Repo. Geheime Werte gehören in die Umgebungsvariablen bei Render.
