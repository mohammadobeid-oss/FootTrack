import * as SQLite from 'expo-sqlite';

// FootTrack keeps its training sessions in this local SQLite file.
// The file is stored on the phone, so the data survives an app restart.
const DATABASE_NAME = 'foottrack.db';

// The database is opened only once and reused by every function below.
let databasePromise = null;

function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync(DATABASE_NAME)
      .then(async (db) => {
        await db.execAsync(`
          PRAGMA journal_mode = WAL;
          CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            date TEXT NOT NULL,
            duration INTEGER NOT NULL,
            type TEXT NOT NULL,
            intensity TEXT NOT NULL,
            notes TEXT
          );
        `);
        return db;
      })
      .catch((error) => {
        // Allow a later retry if opening the database failed.
        databasePromise = null;
        throw error;
      });
  }

  return databasePromise;
}

// READ: newest training date first.
export async function getSessions() {
  const db = await getDatabase();
  return db.getAllAsync(
    'SELECT * FROM sessions ORDER BY date DESC, id DESC'
  );
}

// CREATE
export async function addSession(session) {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO sessions (title, date, duration, type, intensity, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      session.title,
      session.date,
      session.duration,
      session.type,
      session.intensity,
      session.notes,
    ]
  );

  return result.lastInsertRowId;
}

// UPDATE
export async function updateSession(id, session) {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE sessions
     SET title = ?, date = ?, duration = ?, type = ?, intensity = ?, notes = ?
     WHERE id = ?`,
    [
      session.title,
      session.date,
      session.duration,
      session.type,
      session.intensity,
      session.notes,
      id,
    ]
  );
}

// DELETE
export async function deleteSession(id) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM sessions WHERE id = ?', [id]);
}

// Used by the Dashboard. COUNT and SUM are calculated by SQLite itself.
export async function getSessionStats() {
  const db = await getDatabase();
  const row = await db.getFirstAsync(
    `SELECT COUNT(*) AS totalSessions,
            COALESCE(SUM(duration), 0) AS totalMinutes
     FROM sessions`
  );

  return {
    totalSessions: row.totalSessions,
    totalMinutes: row.totalMinutes,
  };
}
