// Lernsessions anzeigen (Story #14a) und erstellen.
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

    // POST /api/sessions: erstellt eine neue Lernsession.
    router.post('/', (req, res) => {

        // Daten aus dem Request auslesen.
        const {
            title,
            subject,
            date,
            startTime,
            endTime,
            language,
            location,
            description,
            maxParticipants
        } = req.body;

        // Prüfen, ob alle Pflichtfelder ausgefüllt sind.
        if (!title || !subject || !date || !startTime ||
            !endTime || !language || !location) {
            return res.status(400).json({
                error: 'Bitte alle Pflichtfelder ausfüllen.'
            });
        }

        // Das Datum darf nicht in der Vergangenheit liegen.
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const sessionDate = new Date(date + 'T00:00:00');

        if (isNaN(sessionDate.getTime()) || sessionDate < today) {
            return res.status(400).json({
                error: 'Bitte ein gültiges Datum auswählen.'
            });
        }

        // Die Endzeit muss nach der Startzeit liegen.
        if (endTime <= startTime) {
            return res.status(400).json({
                error: 'Die Endzeit muss nach der Startzeit liegen.'
            });
        }

        // Die optionale Teilnehmerzahl überprüfen.
        if (maxParticipants != null &&
            (!Number.isInteger(maxParticipants) || maxParticipants < 1)) {
            return res.status(400).json({
                error: 'Bitte eine gültige Teilnehmerzahl eingeben.'
            });
        }

        try {
            // Prüfen, ob ein Online-Link oder ein Ort angegeben wurde.
            const isOnline = /^https?:\/\//i.test(location);

            // Lernsession in der Datenbank speichern.
            const insert = db.prepare(`
        INSERT INTO learnsession (
            title,
            subject,
            date,
            start_time,
            end_time,
            language,
            location,
            online_link,
            description,
            max_participants
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

            const result = insert.run(
                title,
                subject,
                date,
                startTime,
                endTime,
                language,
                isOnline ? null : location,
                isOnline ? location : null,
                description || null,
                maxParticipants ?? null
            );

            // Erfolgreiche Erstellung bestätigen.
            return res.status(201).json({
                id: Number(result.lastInsertRowid),
                message: 'Lernsession erfolgreich erstellt.'
            });

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                error: 'Lernsession konnte nicht gespeichert werden.'
            });
        }
    });

    return router;
}