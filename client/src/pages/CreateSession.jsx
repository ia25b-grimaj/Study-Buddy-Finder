import { useState } from 'react';

export default function CreateSession() {

    // Speichert die Fehlermeldung des Formulars.
    const [error, setError] = useState('');

    // Speichert alle Eingaben des Formulars.
    const [form, setForm] = useState({
        title: '',
        subject: '',
        date: '',
        startTime: '',
        endTime: '',
        language: '',
        location: '',
        description: '',
        maxParticipants: ''
    });

    // Aktualisiert das Feld, das geändert wurde.
    function handleChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Prüft die Eingaben und sendet sie an den Server.
    async function handleSubmit(event) {
        event.preventDefault();
        setError('');

        // Pflichtfelder prüfen.
        const requiredFields = [
            'title', 'subject', 'date', 'startTime',
            'endTime', 'language', 'location'
        ];

        if (requiredFields.some(field => !form[field].trim())) {
            setError('Bitte alle Pflichtfelder ausfüllen.');
            return;
        }

        // Datum prüfen.
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (new Date(form.date + 'T00:00:00') < today) {
            setError('Das Datum liegt in der Vergangenheit.');
            return;
        }

        // Start- und Endzeit vergleichen.
        if (form.endTime <= form.startTime) {
            setError('Die Endzeit muss nach der Startzeit liegen.');
            return;
        }

        // Die Teilnehmerzahl muss eine positive ganze Zahl sein.
        if (form.maxParticipants !== '' &&
            (!Number.isInteger(Number(form.maxParticipants)) ||
                Number(form.maxParticipants) < 1)) {
            setError('Bitte eine gültige Teilnehmerzahl eingeben.');
            return;
        }

        try {
            // Daten als JSON an das Backend senden.
            const response = await fetch('/api/sessions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...form,
                    maxParticipants: form.maxParticipants
                        ? Number(form.maxParticipants)
                        : null
                })
            });

            // Fehlermeldung vom Backend anzeigen.
            if (!response.ok) {
                const data = await response.json();
                setError(data.error || 'Speichern fehlgeschlagen.');
                return;
            }

            // Nach erfolgreichem Speichern zur Übersicht wechseln.
            window.location.href = '/sessions';

        } catch {
            setError('Verbindung zum Server fehlgeschlagen.');
        }
    }

    return (
        <div>
            <h1>Lernsession erstellen</h1>

            {/* Fehlermeldung anzeigen, falls ein Fehler vorliegt. */}
            {error && (
                <p role="alert" style={{ color: 'red' }}>
                    {error}
                </p>
            )}

            <form onSubmit={handleSubmit} noValidate>
                <label>
                    Titel *
                    <input
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        required
                    />
                </label>

                <label>
                    Fach *
                    <input
                        name="subject"
                        value={form.subject}
                        onChange={handleChange}
                        required
                    />
                </label>

                <label>
                    Datum *
                    <input
                        type="date"
                        name="date"
                        value={form.date}
                        onChange={handleChange}
                        required
                    />
                </label>

                <label>
                    Startzeit *
                    <input
                        type="time"
                        name="startTime"
                        value={form.startTime}
                        onChange={handleChange}
                        required
                    />
                </label>

                <label>
                    Endzeit *
                    <input
                        type="time"
                        name="endTime"
                        value={form.endTime}
                        onChange={handleChange}
                        required
                    />
                </label>

                <label>
                    Sprache *
                    <input
                        name="language"
                        value={form.language}
                        onChange={handleChange}
                        required
                    />
                </label>

                <label>
                    Ort oder Online-Link *
                    <input
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        required
                    />
                </label>

                <label>
                    Beschreibung
                    <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                    />
                </label>

                <label>
                    Maximale Teilnehmerzahl
                    <input
                        type="number"
                        name="maxParticipants"
                        min="1"
                        value={form.maxParticipants}
                        onChange={handleChange}
                    />
                </label>

                <button type="submit">
                    Lernsession erstellen
                </button>
            </form>
        </div>
    );
}