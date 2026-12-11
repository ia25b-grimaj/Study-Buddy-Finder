// Beispiel für eine Route: Fächer anzeigen und erfassen.
// Muster für jede Story: Route hier, Tabelle in db.js, Seite im Client, Test in server/test.
import { Router } from 'express';

export function subjectsRouter(db) {
  const router = Router();

  // GET /api/subjects: alle Fächer, alphabetisch
  router.get('/', (req, res) => {
    const rows = db.prepare('SELECT id, name FROM subjects ORDER BY name').all();
    res.json(rows);
  });

  // POST /api/subjects: neues Fach erfassen, Body { "name": "Physik" }
  router.post('/', (req, res) => {
    const name = String(req.body?.name ?? '').trim();
    if (!name) return res.status(400).json({ error: 'Name fehlt' });

    const exists = db.prepare('SELECT id FROM subjects WHERE name = ?').get(name);
    if (exists) return res.status(409).json({ error: 'Fach gibt es schon' });

    const { lastInsertRowid } = db.prepare('INSERT INTO subjects (name) VALUES (?)').run(name);
    res.status(201).json({ id: Number(lastInsertRowid), name });
  });

  return router;
}
