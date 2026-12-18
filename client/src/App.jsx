import { useState } from 'react';
import Subjects from './pages/Subjects.jsx';
import Sessions from './pages/Sessions.jsx';
import CreateSession from './pages/CreateSession.jsx';
import Register from './pages/Register.jsx';
import Login from './pages/Login.jsx';

// Startseite und Navigation. Neue Seiten als eigene Komponenten in src/pages anlegen.
export default function App() {
  // Unterstützt direkte URL-Pfade (/sessions, /sessions/create) und die Navigation.
  const initialPage =
    window.location.pathname === '/sessions/create'
      ? 'create-session'
      : window.location.pathname === '/sessions'
        ? 'sessions'
        : 'subjects';
  const [page, setPage] = useState(initialPage);
  const [notice, setNotice] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  function handleRegisterSuccess(email) {
    setNotice(`Konto für ${email} wurde erfolgreich erstellt.`);
    setPage('subjects');
  }

  function handleLoginSuccess(user) {
    setCurrentUser(user);
    setNotice(`Willkommen zurück, ${user.email}!`);
    setPage('subjects');
  }

  function handleLogout() {
    setCurrentUser(null);
    setNotice('Du wurdest abgemeldet.');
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
          <button type="button" onClick={() => { setNotice(''); setPage('sessions'); }}>
            Lernsessions
          </button>
          <button type="button" onClick={() => { setNotice(''); setPage('create-session'); }}>
            Lernsession erstellen
          </button>
          {currentUser ? (
            <>
              <span className="muted">Eingeloggt als {currentUser.email}</span>
              <button type="button" onClick={handleLogout}>
                Abmelden
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => { setNotice(''); setPage('login'); }}>
                Login
              </button>
              <button type="button" onClick={() => { setNotice(''); setPage('register'); }}>
                Registrieren
              </button>
            </>
          )}
        </nav>
      </header>
      {notice && <p className="success">{notice}</p>}
      {page === 'subjects' && <Subjects />}
      {page === 'sessions' && <Sessions />}
      {page === 'create-session' && <CreateSession />}
      {page === 'register' && <Register onSuccess={handleRegisterSuccess} />}
      {page === 'login' && <Login onSuccess={handleLoginSuccess} />}
    </main>
  );
}
