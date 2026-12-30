import type { MoodId } from '../moods';

export type Param = string | number | null;
export interface Db {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, ...params: Param[]): Promise<{ lastInsertRowId: number; changes: number }>;
  getAllAsync<T>(sql: string, ...params: Param[]): Promise<T[]>;
}
export type Entry = { id: number; mood: MoodId; intensity: number; tags: string[]; note: string; created_at: number };

export const init = (db: Db) => db.execAsync(`
  CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mood TEXT NOT NULL,
    intensity INTEGER NOT NULL,
    tags TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`);

export async function entries(db: Db): Promise<Entry[]> {
  const rows = await db.getAllAsync<Omit<Entry, 'tags'> & { tags: string }>('SELECT * FROM entries ORDER BY created_at DESC, id DESC');
  return rows.map((r) => ({ ...r, tags: r.tags ? r.tags.split(',') : [] }));
}
export const addEntry = (db: Db, e: Omit<Entry, 'id'>) =>
  db.runAsync('INSERT INTO entries (mood, intensity, tags, note, created_at) VALUES (?, ?, ?, ?, ?)', e.mood, e.intensity, e.tags.join(','), e.note.trim(), e.created_at);
export const deleteEntry = (db: Db, id: number) => db.runAsync('DELETE FROM entries WHERE id = ?', id);
export const clearEntries = (db: Db) => db.runAsync('DELETE FROM entries');

export async function getSetting<T>(db: Db, key: string, fallback: T): Promise<T> {
  const [row] = await db.getAllAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', key);
  return row ? (JSON.parse(row.value) as T) : fallback;
}
export const setSetting = (db: Db, key: string, value: unknown) =>
  db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, JSON.stringify(value));

/** Two weeks of made-up check-ins so the graphs can be demonstrated. */
export async function addSamples(db: Db, now = Date.now()) {
  const moods: MoodId[] = ['good', 'okay', 'great', 'anxious', 'good', 'sad', 'okay', 'great', 'good', 'angry', 'okay', 'good', 'great', 'good'];
  const tags = [['study'], ['sleep'], ['friends'], ['study'], ['exercise'], ['sleep'], ['food'], ['friends', 'family'], ['family'], ['study'], ['food'], ['exercise'], ['friends'], ['sleep']];
  for (let i = 0; i < moods.length; i++)
    await addEntry(db, { mood: moods[i], intensity: 2 + (i % 4), tags: tags[i], note: 'Sample entry', created_at: now - (moods.length - i) * 86400000 });
}
export const removeSamples = (db: Db) => db.runAsync("DELETE FROM entries WHERE note = 'Sample entry'");
