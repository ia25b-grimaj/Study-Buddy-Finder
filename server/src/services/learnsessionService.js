// Holt Lernsessions aus der Datenbank und filtert optional nach Fach, Sprache, Datum und Titel.
export function findLearnSessions(db, { subject, language, date, title } = {}) {
  const conditions = [];
  const params = [];

  if (subject) {
    conditions.push('subject = ?');
    params.push(subject);
  }

  if (language) {
    conditions.push('language = ?');
    params.push(language);
  }

  if (date) {
    conditions.push('date = ?');
    params.push(date);
  }

  if (title) {
    conditions.push('LOWER(title) LIKE LOWER(?)');
    params.push(`%${title}%`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT * FROM learnsession ${where} ORDER BY date, start_time`;

  return db.prepare(sql).all(...params);
}
