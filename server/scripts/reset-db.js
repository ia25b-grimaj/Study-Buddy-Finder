// Löscht die lokale Datenbankdatei. Beim nächsten Start legt der Server sie neu an,
// mit den Tabellen aus SCHEMA und den Beispieldaten aus src/db.js.
// Aufruf im Hauptordner: npm run db:reset
// Vorher den Server stoppen (Ctrl + C), sonst arbeitet er mit der alten Datei weiter.
import { rmSync } from 'node:fs';

const file = process.env.DB_FILE ?? 'data/app.db';

// SQLite legt manchmal Hilfsdateien neben der Datenbank an (-wal, -shm, -journal).
for (const f of [file, `${file}-wal`, `${file}-shm`, `${file}-journal`]) {
  rmSync(f, { force: true }); // force: kein Fehler, wenn die Datei nicht existiert
}
console.log(`Datenbank zurückgesetzt (${file}). Starten Sie jetzt "npm run dev".`);
