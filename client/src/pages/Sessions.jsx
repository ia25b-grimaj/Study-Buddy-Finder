import { useEffect, useState } from 'react';

// Macht aus Start und Ende z. B. «Mo., 21.12.2026, 14:00 – 16:00 Uhr».
function formatTime(startsAt, endsAt) {
    const time = { hour: '2-digit', minute: '2-digit' };
    const date = { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' };
    const start = new Date(startsAt).toLocaleString('de-CH', { ...date, ...time });
    const end = new Date(endsAt).toLocaleTimeString('de-CH', time);
    return `${start} – ${end} Uhr`;
}

// Übersicht aller aktiven und zukünftigen Lernsessions (Story #14a).
export default function Sessions() {
    // null = noch nicht geladen. So erscheint der Hinweis «keine Sessions» nicht schon beim Laden.
    const [sessions, setSessions] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        async function load() {
            try {
                const res = await fetch('/api/sessions');
                if (!res.ok) throw new Error(`Status ${res.status}`);
                setSessions(await res.json());
            } catch {
                setError('Die Lernsessions konnten nicht geladen werden.');
            }
        }
        load();
    }, []);

    return (
        <section>
            <h2>Lernsessions</h2>
            {error && <p className="error">{error}</p>}
            {sessions?.length === 0 && <p className="muted">Zurzeit sind keine Lernsessions geplant.</p>}
            {sessions?.map((s) => (
                <article key={s.id} className="card">
                    <h3>{s.title}</h3>
                    <p className="muted">{s.subject}</p>
                    <p>{formatTime(s.startsAt, s.endsAt)}</p>
                    <p>Ort: {s.location}</p>
                    <p>Teilnehmende: {s.participantCount}</p>
                </article>
            ))}
        </section>
    );
}