import { useState } from 'react';
import Subjects from './pages/Subjects.jsx';
import Register from './pages/Register.jsx';

// Startseite. Neue Seiten als eigene Komponenten in src/pages anlegen.
export default function App() {
  const [page, setPage] = useState('subjects');
  const [notice, setNotice] = useState('');

  function handleRegisterSuccess(email) {
    setNotice(`Konto für ${email} wurde erfolgreich erstellt.`);
    setPage('subjects');
  }

  return (
    <main className="container">
      <header>
        <h1>Study Buddy Finder</h1>
        <p className="muted">Team: [Teamname eintragen]</p>
        <nav className="nav">
          <button type="button" onClick={() => setPage('subjects')}>
            Fächer
          </button>
          <button type="button" onClick={() => { setNotice(''); setPage('register'); }}>
            Registrieren
          </button>
        </nav>
      </header>
      {notice && <p className="success">{notice}</p>}
      {page === 'register' ? <Register onSuccess={handleRegisterSuccess} /> : <Subjects />}
    </main>
  );
}
