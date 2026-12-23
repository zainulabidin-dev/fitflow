// Date helpers. All habit check-ins are stored as local date keys: "YYYY-MM-DD".

export function toKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayKey(now = new Date()) {
  return toKey(now);
}

export function parseKey(key) {
  // Parse at UTC noon so day arithmetic is immune to DST/timezone edges.
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

export function isValidKey(key) {
  if (typeof key !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const date = parseKey(key);
  return !Number.isNaN(date.getTime()) && toKey(new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())) === key;
}

export function addDays(key, days) {
  const date = parseKey(key);
  date.setUTCDate(date.getUTCDate() + days);
  return toKey(new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function lastNDays(n, endKey = todayKey()) {
  return Array.from({ length: n }, (_, i) => addDays(endKey, i - (n - 1)));
}

/** Current streak: consecutive checked days ending today, or yesterday if today is not checked yet. */
export function currentStreak(checkins, endKey = todayKey()) {
  const set = new Set(checkins);
  let cursor = set.has(endKey) ? endKey : addDays(endKey, -1);
  if (!set.has(cursor)) return 0;
  let streak = 0;
  while (set.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function longestStreak(checkins) {
  const sorted = [...new Set(checkins)].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const key of sorted) {
    run = prev !== null && addDays(prev, 1) === key ? run + 1 : 1;
    best = Math.max(best, run);
    prev = key;
  }
  return best;
}

/** Check-ins inside the trailing 7-day window ending on endKey (inclusive). */
export function countInLastDays(checkins, n = 7, endKey = todayKey()) {
  const window = new Set(lastNDays(n, endKey));
  return checkins.filter((key) => window.has(key)).length;
}
