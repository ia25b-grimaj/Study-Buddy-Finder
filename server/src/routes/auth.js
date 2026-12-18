// Auth-Routen: Registrierung und Login von Lernenden.
import { Router } from 'express';
import { hashPassword, verifyPassword } from '../password.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LOGIN_ERROR = 'E-Mail oder Passwort ist falsch';

// Prüft, ob das Passwort alle Sicherheitsregeln erfüllt:
// mind. 8 Zeichen, mindestens ein Buchstabe, eine Zahl und ein Sonderzeichen.
function isPasswordValid(password) {
  return (
    password.length >= 8 &&
    /[a-zA-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^a-zA-Z0-9]/.test(password)
  );
}

export function authRouter(db) {
  const router = Router();

  // POST /api/auth/register: neues Konto anlegen, Body { "email", "password" }
  router.post('/register', (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Bitte eine gültige E-Mail-Adresse eingeben' });
    }

    if (!isPasswordValid(password)) {
      return res.status(400).json({
        error: 'Passwort muss mindestens 8 Zeichen, Buchstaben, Zahlen und ein Sonderzeichen enthalten',
      });
    }

    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (exists) {
      return res.status(409).json({ error: 'Diese E-Mail-Adresse ist bereits registriert' });
    }

    const passwordHash = hashPassword(password);
    const { lastInsertRowid } = db
      .prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)')
      .run(email, passwordHash);

    res.status(201).json({ id: Number(lastInsertRowid), email });
  });

  // POST /api/auth/login: Zugangsdaten prüfen, Body { "email", "password" }
  router.post('/login', (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!email || !password) {
      return res.status(401).json({ error: LOGIN_ERROR });
    }

    const user = db
      .prepare('SELECT id, email, password_hash FROM users WHERE email = ?')
      .get(email);

    // Einheitliche Fehlermeldung: nicht verraten, ob E-Mail oder Passwort falsch war.
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: LOGIN_ERROR });
    }

    res.json({ id: user.id, email: user.email });
  });

  return router;
}
