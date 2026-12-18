// Express-App ohne listen(), damit die Tests sie mit einer eigenen Datenbank starten können.
import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { subjectsRouter } from './routes/subjects.js';
import { sessionsRouter } from './routes/sessions.js';
import { authRouter } from './routes/auth.js';

export function createApp(db) {
  const app = express();
  app.use(express.json());

  // API: neue Routen hier anhängen
  app.use('/api/subjects', subjectsRouter(db));
  // API für Lernsessions registrieren.
  app.use('/api/sessions', sessionsRouter(db));
  app.use('/api/auth', authRouter(db));

  // Produktion (z. B. Render): Express liefert auch das gebaute React-Frontend aus.
  const dist = fileURLToPath(new URL('../../client/dist', import.meta.url));
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.get(/^\/(?!api).*/, (req, res) => res.sendFile('index.html', { root: dist }));
  }

  return app;
}
