// Passwörter sicher mit Salt und scrypt (in Node eingebaut) hashen.
import { randomBytes, scryptSync } from 'node:crypto';

// Erzeugt einen zufälligen Salt und hasht das Passwort damit.
// Ergebnis-Format: "<salt>:<hash>" (beides als Hex-Text).
export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
