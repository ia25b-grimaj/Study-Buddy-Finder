// Passwörter sicher mit Salt und scrypt (in Node eingebaut) hashen und prüfen.
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

// Erzeugt einen zufälligen Salt und hasht das Passwort damit.
// Ergebnis-Format: "<salt>:<hash>" (beides als Hex-Text).
export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

// Prüft, ob ein eingegebenes Passwort zum gespeicherten "<salt>:<hash>" passt.
export function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash).split(':');
  if (!salt || !keyHex) return false;

  const storedKey = Buffer.from(keyHex, 'hex');
  const derivedKey = scryptSync(password, salt, 64);

  // timingSafeEqual verhindert, dass man an der Antwortzeit Rückschlüsse zieht.
  return storedKey.length === derivedKey.length && timingSafeEqual(storedKey, derivedKey);
}
