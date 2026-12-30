import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import * as repo from '../src/db/repo';
import { brightTag, counts, lastDays, roughPatch, streak } from '../src/stats';

async function open(): Promise<repo.Db> {
  const sql = new DatabaseSync(':memory:');
  const db: repo.Db = {
    execAsync: async (q) => sql.exec(q),
    runAsync: async (q, ...p) => { const r = sql.prepare(q).run(...p); return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) }; },
    getAllAsync: async <T>(q: string, ...p: repo.Param[]) => sql.prepare(q).all(...p) as T[],
  };
  await repo.init(db);
  return db;
}
const now = new Date(2026, 11, 23, 15);
const at = (daysAgo: number) => new Date(2026, 11, 23 - daysAgo, 10).getTime();

test('save, read and delete check-ins and settings', async () => {
  const db = await open();
  await repo.addEntry(db, { mood: 'good', intensity: 4, tags: ['study', 'food'], note: ' hi ', created_at: at(0) });
  let [e] = await repo.entries(db);
  assert.deepEqual([e.mood, e.intensity, e.tags, e.note], ['good', 4, ['study', 'food'], 'hi']);
  await repo.deleteEntry(db, e.id);
  assert.equal((await repo.entries(db)).length, 0);
  assert.equal(await repo.getSetting(db, 'name', 'x'), 'x');
  await repo.setSetting(db, 'name', 'Sara');
  assert.equal(await repo.getSetting(db, 'name', 'x'), 'Sara');
});

test('samples can be removed without touching real entries', async () => {
  const db = await open();
  await repo.addEntry(db, { mood: 'sad', intensity: 1, tags: [], note: 'mine', created_at: at(0) });
  await repo.addSamples(db, now.getTime());
  assert.equal((await repo.entries(db)).length, 15);
  await repo.removeSamples(db);
  assert.equal((await repo.entries(db)).length, 1);
});

test('statistics', () => {
  const mk = (mood: any, d: number, tags: string[] = []) => ({ id: d, mood, intensity: 3, tags, note: '', created_at: at(d) });
  const list = [mk('great', 1, ['friends']), mk('good', 2, ['friends']), mk('sad', 3, ['study']), mk('angry', 5)];
  assert.equal(streak(list, now), 3); // today not logged yet
  assert.equal(streak([], now), 0);
  const week = lastDays(list, 7, now);
  assert.equal(week.length, 7);
  assert.equal(week[6].mood, null);
  assert.equal(week[5].mood, 'great');
  assert.equal(counts(list).find((c) => c.mood === 'sad')!.n, 1);
  assert.equal(brightTag(list), 'friends');
  assert.equal(roughPatch(list), false);
  assert.equal(roughPatch([...list, mk('sad', 0)]), true);
});
