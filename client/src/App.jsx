import Subjects from './pages/Subjects.jsx';
import CreateSession from './pages/CreateSession.jsx';

// Startseite und Navigation.
export default function App() {
    const path = window.location.pathname;

    return (
        <main className="container">
            <header>
                <h1>Study Buddy Finder</h1>
                <p className="muted">Team: [Teamname eintragen]</p>
            </header>

            {/* Formular über den URL-Pfad öffnen. */}
            {path === '/sessions/create' ? (
                <CreateSession />
            ) : (
                <Subjects />
            )}
        </main>
    );
}