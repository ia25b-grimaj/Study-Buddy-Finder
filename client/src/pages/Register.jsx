import { useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Prüft die Passwort-Regeln vor dem Absenden im Browser.
function isPasswordValid(password) {
  return (
    password.length >= 8 &&
    /[a-zA-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^a-zA-Z0-9]/.test(password)
  );
}

// Registrierungsseite: E-Mail, Passwort, Bestätigung, Client-Validierung und Weiterleitung.
export default function Register({ onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Bitte eine gültige E-Mail-Adresse eingeben');
      return;
    }

    if (!isPasswordValid(password)) {
      setError(
        'Passwort muss mindestens 8 Zeichen, Buchstaben, Zahlen und ein Sonderzeichen enthalten',
      );
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwörter stimmen nicht überein');
      return;
    }

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: trimmedEmail, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }

    onSuccess(data.email);
  }

  return (
    <section>
      <h2>Registrieren</h2>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <label>
          E-Mail
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@beispiel.ch"
          />
        </label>

        <label>
          Passwort
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <small className="muted">
            Mind. 8 Zeichen, Buchstaben, Zahlen und ein Sonderzeichen
          </small>
        </label>

        <label>
          Passwort bestätigen
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </label>

        <button type="submit">Konto erstellen</button>
      </form>
      {error && <p className="error">{error}</p>}
    </section>
  );
}
