
// Datenbank: SQLite, direkt in Node eingebaut (node:sqlite, ab Node 22.13).
// Die Datei liegt in server/data/app.db und ist nicht im Git (siehe .gitignore).
// Jede Person hat ihre eigene app.db mit eigenen Testdaten. Geteilt werden nur
// SCHEMA und Beispieldaten in dieser Datei. Zurücksetzen: npm run db:reset

import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { hashPassword } from './password.js';

// Schema: Hier kommen neue Tabellen dazu. Pro Story nur die Tabellen, die sie braucht.
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS subjects (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS learnsession (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    language TEXT NOT NULL,
    location TEXT,
    online_link TEXT,
    description TEXT,
    max_participants INTEGER
  );
`;

// Beispieldaten, damit die App beim ersten Start nicht leer ist.
// Daten, die das ganze Team braucht (z. B. für die Demo im Review), gehören hierher
// und nicht in die Datei app.db. So kommen sie über Git auf alle Laptops und auf Render.
const SEED_SUBJECTS = ['Mathematik', 'Englisch', 'Allgemeinbildung', 'Programmieren'];
const SEED_USERS = [
  { email: 'anna@beispiel.ch', password: 'DemoUser1!' },
  { email: 'luca@beispiel.ch', password: 'DemoUser2!' },
];

// Öffnet die Datenbank und macht sie bereit. Wird beim Start des Servers aufgerufen
// (src/index.js) und in den Tests (dort mit ':memory:').
//
// file: Pfad zur Datenbankdatei. Reihenfolge:
//   1. Wert, der beim Aufruf übergeben wird, z. B. openDb(':memory:') in den Tests
//   2. Umgebungsvariable DB_FILE, falls gesetzt
//   3. sonst 'data/app.db' (relativ zum Ordner server/, also server/data/app.db)
// ':memory:' ist ein spezieller Name: Die Datenbank liegt nur im Arbeitsspeicher
// und ist weg, sobald das Programm endet. Ideal für Tests.
export function openDb(file = process.env.DB_FILE ?? 'data/app.db') {
  // SQLite legt die Datei selbst an, aber nicht den Ordner. Darum den Ordner
  // erstellen, falls er fehlt (recursive: kein Fehler, wenn es ihn schon gibt).
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });

  // Datei öffnen. Gibt es sie noch nicht, entsteht eine leere Datenbank.
  // "Sync": Jede Abfrage ist fertig, bevor die nächste Zeile läuft (kein await nötig).
  const db = new DatabaseSync(file);

  // Tabellen anlegen. Wegen IF NOT EXISTS bleiben bestehende Tabellen und Daten
  // unverändert. Achtung: Eine neue Spalte in einer bestehenden Tabelle kommt so
  // NICHT in eine alte app.db. Dann einmal "npm run db:reset" ausführen.
  db.exec(SCHEMA);

  // Beispieldaten einfüllen, aber nur in leere Tabellen (siehe seed).
  seed(db);
  seedLearnSessions(db);

  return db;
}

// Füllt die Tabelle nur, wenn sie leer ist. Eigene Daten werden nie überschrieben.
// Auf Render startet die DB nach jedem Deploy leer und bekommt so wieder die Beispieldaten.
function seed(db) {
  const { count: subjectCount } = db.prepare('SELECT COUNT(*) AS count FROM subjects').get();
  if (subjectCount === 0) {
    const insertSubject = db.prepare('INSERT INTO subjects (name) VALUES (?)');
    for (const name of SEED_SUBJECTS) insertSubject.run(name);
  }

  const { count: userCount } = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (userCount === 0) {
    const insertUser = db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)');
    for (const user of SEED_USERS) {
      insertUser.run(user.email, hashPassword(user.password));
    }
  }
}

// Erstellt eine Beispiel-Lernsession, falls die Tabelle noch leer ist.
function seedLearnSessions(db) {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM learnsession').get();
  if (count > 0) return;

  const insert = db.prepare(`
    INSERT INTO learnsession (
      title,
      subject,
      date,
      start_time,
      end_time,
      language,
      location,
      description,
      max_participants
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insert.run(
      'Gemeinsam JavaScript lernen',
      'Programmieren',
      '2026-12-20',
      '14:00',
      '16:00',
      'Deutsch',
      'Raum 204',
      'Wir lernen gemeinsam JavaScript und lösen Übungsaufgaben.',
      5
  );
}
