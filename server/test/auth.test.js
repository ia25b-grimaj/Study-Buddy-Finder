// Tests für die Auth-Routen (POST /api/auth/register und POST /api/auth/login).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { openDb } from '../src/db.js';

let db;
let server;
let base;

before(async () => {
  db = openDb(':memory:');
  const app = createApp(db);
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test('POST /api/auth/register legt ein neues Konto mit gehashtem und gesaltetem Passwort an', async () => {
  const res = await fetch(`${base}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'neu@beispiel.ch', password: 'MeinPasswort1!' }),
  });

  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.email, 'neu@beispiel.ch');
  assert.equal(body.password_hash, undefined);

  // Prüfen, dass das Passwort in der DB als "<salt>:<hash>" und nicht im Klartext steht
  const row = db.prepare('SELECT password_hash FROM users WHERE email = ?').get('neu@beispiel.ch');
  assert.ok(row.password_hash.includes(':'));
  assert.ok(!row.password_hash.includes('MeinPasswort1!'));
  const [salt, hash] = row.password_hash.split(':');
  assert.equal(salt.length, 32);
  assert.equal(hash.length, 128);
});

test('POST /api/auth/register mit ungültiger E-Mail gibt 400', async () => {
  const res = await fetch(`${base}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'keine-email', password: 'MeinPasswort1!' }),
  });
  assert.equal(res.status, 400);
});

test('POST /api/auth/register mit schwachem Passwort gibt 400', async () => {
  const ungueltigePasswoerter = [
    'Ab1!',          // zu kurz (weniger als 8 Zeichen)
    'Passwort123',   // kein Sonderzeichen
    'Passwort!!!',   // keine Zahl
    '12345678!',     // kein Buchstabe
  ];

  for (const password of ungueltigePasswoerter) {
    const res = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@beispiel.ch', password }),
    });
    assert.equal(res.status, 400);
  }
});

test('POST /api/auth/register mit bereits vergebener E-Mail gibt 409', async () => {
  const res = await fetch(`${base}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'Anna@Beispiel.ch', password: 'MeinPasswort1!' }),
  });
  assert.equal(res.status, 409);
});

test('POST /api/auth/login mit gültigen Zugangsdaten gibt 200 und User-Daten zurück', async () => {
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'Anna@Beispiel.ch', password: 'DemoUser1!' }),
  });

  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.email, 'anna@beispiel.ch');
  assert.equal(typeof body.id, 'number');
  assert.equal(body.password_hash, undefined);
});

test('POST /api/auth/login gibt bei falschem Passwort und unbekannter E-Mail dieselbe 401-Meldung', async () => {
  const resFalschesPasswort = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'anna@beispiel.ch', password: 'FalschesPasswort1!' }),
  });

  const resUnbekannteEmail = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'unbekannt@beispiel.ch', password: 'DemoUser1!' }),
  });

  assert.equal(resFalschesPasswort.status, 401);
  assert.equal(resUnbekannteEmail.status, 401);

  const bodyFalschesPasswort = await resFalschesPasswort.json();
  const bodyUnbekannteEmail = await resUnbekannteEmail.json();

  // Beide Fälle müssen exakt dieselbe Fehlermeldung liefern (kein Hinweis auf das falsche Feld)
  assert.equal(bodyFalschesPasswort.error, bodyUnbekannteEmail.error);
});

test('POST /api/auth/login mit fehlenden Eingaben gibt 401', async () => {
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: '', password: '' }),
  });
  assert.equal(res.status, 401);
});
