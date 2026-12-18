import LearnSessions from './pages/LearnSessions.jsx';
import Subjects from './pages/Subjects.jsx';

// Startseite. Neue Seiten als eigene Komponenten in src/pages anlegen.
export default function App() {
  return (
    <main className="container">
      <header>
        <h1>Study Buddy Finder</h1>
        <p className="muted">Team: [Teamname eintragen]</p>
      </header>
      <LearnSessions />
      <Subjects />
    </main>
  );
}
