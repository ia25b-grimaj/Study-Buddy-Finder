// Lernsessions anzeigen (Story #14a).
import { Router } from 'express';

export function sessionsRouter(db) {
    const router = Router();

    // GET /api/sessions: aktive und zukünftige Lernsessions, die nächste zuerst
    router.get('/', (req, res) => {
        // Solange das Ende noch nicht vorbei ist, läuft die Session gerade oder kommt noch.
        // LEFT JOIN: Sessions ohne Teilnehmende bleiben in der Liste (Anzahl 0).
        const rows = db
            .prepare(
                `SELECT sessions.id,
                sessions.title,
                subjects.name AS subject,
                sessions.starts_at AS startsAt,
                sessions.ends_at AS endsAt,
                sessions.location,
                COUNT(session_participants.id) AS participantCount
         FROM sessions
         JOIN subjects ON subjects.id = sessions.subject_id
         LEFT JOIN session_participants ON session_participants.session_id = sessions.id
         WHERE sessions.ends_at > ?
         GROUP BY sessions.id
         ORDER BY sessions.starts_at`,
            )
            .all(new Date().toISOString());
        res.json(rows);
    });

    return router;
}