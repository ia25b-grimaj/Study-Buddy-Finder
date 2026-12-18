// Tests für GET und POST /api/sessions. Die Datenbank liegt nur im Arbeitsspeicher.
import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { openDb } from '../src/db.js';

let db;
let server;
let base;

// Gültige Testdaten für eine Lernsession.
const validSession = {
    title: 'JavaScript lernen',
    subject: 'Programmieren',
    date: '2099-12-20',
    startTime: '14:00',
    endTime: '16:00',
    language: 'Deutsch',
    location: 'Raum 204',
    description: 'Gemeinsam lernen',
    maxParticipants: 5
};

// Testserver mit einer temporären Datenbank starten.
before(async () => {
    db = openDb(':memory:');
    server = createApp(db).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://localhost:${server.address().port}`;
});

// Server und Datenbank nach den Tests schliessen.
after(async () => {
    await new Promise((resolve) => server.close(resolve));
    db.close();
});

// Jeder Test startet ohne Sessions in der Übersichtstabelle und legt nur an, was er braucht.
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

// Hilfsfunktion zum Senden einer Lernsession.
function postSession(data) {
    return fetch(`${base}/api/sessions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });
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

// Erfolgreiche Erstellung und Speicherung überprüfen.
test('POST /api/sessions erstellt und speichert eine Lernsession', async () => {
    const res = await postSession(validSession);

    assert.equal(res.status, 201);

    const data = await res.json();

    const session = db.prepare(
        'SELECT * FROM learnsession WHERE id = ?'
    ).get(data.id);

    assert.ok(session);
    assert.equal(session.title, validSession.title);
    assert.equal(session.subject, validSession.subject);
    assert.equal(session.date, validSession.date);
    assert.equal(session.start_time, validSession.startTime);
    assert.equal(session.end_time, validSession.endTime);
    assert.equal(session.language, validSession.language);
    assert.equal(session.location, validSession.location);
    assert.equal(session.description, validSession.description);
    assert.equal(session.max_participants, 5);
});

// Fehlendes Pflichtfeld überprüfen.
test('POST /api/sessions ohne Titel gibt 400', async () => {
    const res = await postSession({
        ...validSession,
        title: ''
    });

    assert.equal(res.status, 400);
});

// Datum in der Vergangenheit überprüfen.
test('POST /api/sessions mit vergangenem Datum gibt 400', async () => {
    const res = await postSession({
        ...validSession,
        date: '2000-01-01'
    });

    assert.equal(res.status, 400);
});

// Ungültige Endzeit überprüfen.
test('POST /api/sessions mit ungültiger Endzeit gibt 400', async () => {
    const res = await postSession({
        ...validSession,
        endTime: '12:00'
    });

    assert.equal(res.status, 400);
});

// Ungültige Teilnehmerzahl überprüfen.
test('POST /api/sessions mit negativer Teilnehmerzahl gibt 400', async () => {
    const res = await postSession({
        ...validSession,
        maxParticipants: -5
    });

    assert.equal(res.status, 400);
});

// Speicherung eines Online-Links überprüfen.
test('POST /api/sessions speichert einen Online-Link', async () => {
    const res = await postSession({
        ...validSession,
        location: 'https://example.com/meeting'
    });

    assert.equal(res.status, 201);

    const data = await res.json();

    const session = db.prepare(
        'SELECT * FROM learnsession WHERE id = ?'
    ).get(data.id);

    assert.equal(session.online_link, 'https://example.com/meeting');
    assert.equal(session.location, null);
});

// Erstellung ohne optionale Felder überprüfen.
test('POST /api/sessions ohne optionale Felder gibt 201', async () => {
    const res = await postSession({
        ...validSession,
        description: undefined,
        maxParticipants: undefined
    });

    assert.equal(res.status, 201);
});