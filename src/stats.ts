import { MoodId, MOODS, moodOf } from './moods';
import type { Entry } from './db/repo';

export type Day = { key: string; date: Date; mood: MoodId | null; score: number };

export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const daysAgo = (now: Date, n: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 12);

/** The last `count` days, oldest first. A day's mood is the one closest to its average score. */
export function lastDays(entries: Entry[], count: number, now = new Date()): Day[] {
  return Array.from({ length: count }, (_, i) => {
    const date = daysAgo(now, count - 1 - i);
    const key = dayKey(date);
    const mine = entries.filter((e) => dayKey(new Date(e.created_at)) === key);
    if (!mine.length) return { key, date, mood: null, score: 0 };
    const score = mine.reduce((s, e) => s + moodOf(e.mood).score, 0) / mine.length;
    const closest = [...mine].sort((a, b) => Math.abs(moodOf(a.mood).score - score) - Math.abs(moodOf(b.mood).score - score))[0];
    return { key, date, mood: closest.mood, score };
  });
}

/** Days in a row with a check-in. Today not being logged yet does not break it. */
export function streak(entries: Entry[], now = new Date()) {
  const logged = new Set(entries.map((e) => dayKey(new Date(e.created_at))));
  let i = logged.has(dayKey(now)) ? 0 : 1;
  let n = 0;
  while (logged.has(dayKey(daysAgo(now, i)))) { n++; i++; }
  return n;
}

export const counts = (entries: Entry[]) => MOODS.map((m) => ({ mood: m.id, n: entries.filter((e) => e.mood === m.id).length }));

/** The tag that appears most on great and good check-ins. */
export function brightTag(entries: Entry[]) {
  const tally = new Map<string, number>();
  for (const e of entries) if (moodOf(e.mood).score >= 4) for (const t of e.tags) tally.set(t, (tally.get(t) ?? 0) + 1);
  return [...tally].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export const roughPatch = (entries: Entry[]) =>
  [...entries].sort((a, b) => b.created_at - a.created_at).slice(0, 5).filter((e) => moodOf(e.mood).score <= 2).length >= 3;
