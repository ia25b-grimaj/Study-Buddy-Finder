// Tests für GET /api/sessions. Die Datenbank liegt nur im Arbeitsspeicher.
import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { openDb } from '../src/db.js';

let db;
let server;
let base;

before(async () => {
    db = openDb(':memory:');
    server = createApp(db).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

// Jeder Test startet ohne Sessions und legt nur an, was er braucht.
beforeEach(() => {
    db.exec('DELETE FROM session_participants; DELETE FROM sessions;');
});

// Zeitpunkt relativ zu jetzt, z. B. inHours(-1) = vor einer Stunde
function inHours(hours) {
    return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

function addSession(title, startsAt, endsAt, participants = []) {
    const { id: subjectId } = db.prepare('SELECT id FROM subjects WHERE name = ?').get('Mathematik');
    const { lastInsertRowid } = db
        .prepare('INSERT INTO sessions (title, subject_id, starts_at, ends_at, location) VALUES (?, ?, ?, ?, ?)')
        .run(title, subjectId, startsAt, endsAt, 'Zimmer 1');
    for (const name of participants) {
        db.prepare('INSERT INTO session_participants (session_id, name) VALUES (?, ?)').run(lastInsertRowid, name);
    }
    return Number(lastInsertRowid);
}

async function getSessions() {
    const res = await fetch(`${base}/api/sessions`);
    assert.equal(res.status, 200);
    return res.json();
}

test('GET /api/sessions liefert Titel, Fach, Zeit, Ort und Teilnehmerzahl', async () => {
    const startsAt = inHours(1);
    const endsAt = inHours(2);
    const id = addSession('Vektoren', startsAt, endsAt, ['Person A', 'Person B']);

    assert.deepEqual(await getSessions(), [
        { id, title: 'Vektoren', subject: 'Mathematik', startsAt, endsAt, location: 'Zimmer 1', participantCount: 2 },
    ]);
});

test('GET /api/sessions liefert nur aktive und zukünftige Sessions, die nächste zuerst', async () => {
    addSession('zukünftig', inHours(1), inHours(2));
    addSession('vergangen', inHours(-3), inHours(-1));
    addSession('aktiv', inHours(-1), inHours(1));

    const titles = (await getSessions()).map((s) => s.title);
    assert.deepEqual(titles, ['aktiv', 'zukünftig']);
});

test('GET /api/sessions zeigt Sessions ohne Teilnehmende mit Anzahl 0', async () => {
    addSession('noch leer', inHours(1), inHours(2));

    const [session] = await getSessions();
    assert.equal(session.participantCount, 0);
});

test('GET /api/sessions liefert eine leere Liste, wenn es keine Sessions gibt', async () => {
    assert.deepEqual(await getSessions(), []);
});