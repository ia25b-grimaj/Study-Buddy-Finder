import { useState } from 'react';

// Login-Seite: E-Mail, Passwort, Fehleranzeige und Weiterleitung nach erfolgreichem Login.
export default function Login({ onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }

    onSuccess(data);
  }

  return (
    <section>
      <h2>Login</h2>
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
        </label>

        <button type="submit">Anmelden</button>
      </form>
      {error && <p className="error">{error}</p>}
    </section>
  );
}
