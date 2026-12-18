import { useState } from 'react';
import Sessions from './pages/Sessions.jsx';
import Subjects from './pages/Subjects.jsx';

// Startseite mit Navigation. Neue Seiten als eigene Komponenten in src/pages anlegen.
export default function App() {
    // Merkt sich, welche Seite sichtbar ist: 'subjects' oder 'sessions'
    const [page, setPage] = useState('subjects');

    return (
        <main className="container">
            <header>
                <h1>Study Buddy Finder</h1>
                <p className="muted">Team: [Teamname eintragen]</p>
                <nav>
                    <button type="button" disabled={page === 'subjects'} onClick={() => setPage('subjects')}>
                        Fächer
                    </button>
                    <button type="button" disabled={page === 'sessions'} onClick={() => setPage('sessions')}>
                        Lernsessions
                    </button>
                </nav>
            </header>
            {page === 'subjects' && <Subjects />}
            {page === 'sessions' && <Sessions />}
        </main>
    );
}