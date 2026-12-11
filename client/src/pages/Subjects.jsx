import { useEffect, useState } from 'react';

// Beispielseite: Fächer laden (GET) und ein neues Fach erfassen (POST).
// Zeigt den Weg einer Story durch alle Schichten: Formular → /api/subjects → Tabelle subjects.
export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  async function load() {
    const res = await fetch('/api/subjects');
    setSubjects(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    const res = await fetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) {
      setError((await res.json()).error);
      return;
    }
    setName('');
    load();
  }

  return (
    <section>
      <h2>Fächer</h2>
      <ul>
        {subjects.map((s) => (
          <li key={s.id}>{s.name}</li>
        ))}
      </ul>
      <form onSubmit={handleSubmit}>
        <label>
          Neues Fach{' '}
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>{' '}
        <button type="submit">Speichern</button>
      </form>
      {error && <p className="error">{error}</p>}
    </section>
  );
}
