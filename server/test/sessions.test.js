import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { openDb } from '../src/db.js';

let server;
let base;
let db;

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
    const app = createApp(db);

    server = app.listen(0);
    await new Promise(resolve => server.once('listening', resolve));
    base = `http://localhost:${server.address().port}`;
});

// Server und Datenbank nach den Tests schliessen.
after(async () => {
    await new Promise(resolve => server.close(resolve));
    db.close();
});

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