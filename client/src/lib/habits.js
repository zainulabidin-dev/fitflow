// Client-side habit logic. Mirrors server/src/utils/dates.js so the
// local-persistence fallback computes identical streaks and stats.

export const CATEGORIES = ["Movement", "Strength", "Mobility", "Mindfulness", "Hydration", "Sleep routine", "Other"];
export const COLORS = [
  { id: "cobalt", label: "Cobalt", hex: "#1d4ed8" },
  { id: "peach", label: "Peach", hex: "#ff9e7a" },
  { id: "charcoal", label: "Charcoal", hex: "#26262b" },
  { id: "teal", label: "Teal", hex: "#0f766e" },
  { id: "violet", label: "Violet", hex: "#7c3aed" },
  { id: "amber", label: "Amber", hex: "#d97706" },
];
export const ICONS = [
  { id: "run", label: "Run", glyph: "↗" },
  { id: "lift", label: "Lift", glyph: "▲" },
  { id: "stretch", label: "Stretch", glyph: "◠" },
  { id: "breathe", label: "Breathe", glyph: "◎" },
  { id: "water", label: "Water", glyph: "◆" },
  { id: "moon", label: "Moon", glyph: "☾" },
  { id: "star", label: "Star", glyph: "★" },
  { id: "bolt", label: "Bolt", glyph: "⚡" },
];

export const colorHex = (id) => COLORS.find((c) => c.id === id)?.hex || COLORS[0].hex;
export const iconGlyph = (id) => ICONS.find((i) => i.id === id)?.glyph || "⚡";

export function toKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
export const todayKey = (now = new Date()) => toKey(now);

function parseKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
}
export function addDays(key, days) {
  const date = parseKey(key);
  date.setUTCDate(date.getUTCDate() + days);
  return toKey(new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}
export const lastNDays = (n, endKey = todayKey()) =>
  Array.from({ length: n }, (_, i) => addDays(endKey, i - (n - 1)));

export function currentStreak(checkins, endKey = todayKey()) {
  const set = new Set(checkins);
  let cursor = set.has(endKey) ? endKey : addDays(endKey, -1);
  if (!set.has(cursor)) return 0;
  let streak = 0;
  while (set.has(cursor)) { streak += 1; cursor = addDays(cursor, -1); }
  return streak;
}

export function longestStreak(checkins) {
  const sorted = [...new Set(checkins)].sort();
  let best = 0; let run = 0; let prev = null;
  for (const key of sorted) {
    run = prev !== null && addDays(prev, 1) === key ? run + 1 : 1;
    best = Math.max(best, run);
    prev = key;
  }
  return best;
}

export function decorateHabit(habit, endKey = todayKey()) {
  const checkins = [...new Set(habit.checkins || [])].sort();
  const window = new Set(lastNDays(7, endKey));
  const weekCount = checkins.filter((k) => window.has(k)).length;
  return {
    ...habit, checkins,
    checkedToday: checkins.includes(endKey),
    currentStreak: currentStreak(checkins, endKey),
    longestStreak: longestStreak(checkins),
    weekCount,
    weekProgress: habit.targetPerWeek ? Math.min(100, Math.round((weekCount / habit.targetPerWeek) * 100)) : 0,
    totalCheckins: checkins.length,
  };
}

export function decorateGoal(goal, habits = []) {
  const linked = goal.habitId ? habits.find((h) => h.id === goal.habitId) : null;
  const progressCount = linked ? (linked.checkins || []).length : goal.currentCount || 0;
  return {
    ...goal,
    linkedHabitName: linked ? linked.name : null,
    progressCount,
    progressPercent: goal.targetCount ? Math.min(100, Math.round((progressCount / goal.targetCount) * 100)) : 0,
    complete: progressCount >= goal.targetCount,
  };
}

export function computeStats(habits) {
  const today = todayKey();
  const week = lastNDays(7, today).map((date) => ({
    date,
    count: habits.filter((h) => h.checkins.includes(date)).length,
  }));
  const weeklyTarget = habits.reduce((s, h) => s + h.targetPerWeek, 0);
  const weeklyDone = habits.reduce((s, h) => s + h.weekCount, 0);
  const checkedToday = habits.filter((h) => h.checkedToday).length;
  return {
    totalHabits: habits.length,
    checkedToday,
    todayPercent: habits.length ? Math.round((checkedToday / habits.length) * 100) : 0,
    bestCurrentStreak: habits.reduce((m, h) => Math.max(m, h.currentStreak), 0),
    totalCheckins: habits.reduce((s, h) => s + h.totalCheckins, 0),
    weeklyDone, weeklyTarget,
    weeklyPercent: weeklyTarget ? Math.min(100, Math.round((weeklyDone / weeklyTarget) * 100)) : 0,
    week,
  };
}

export function dayLabel(key) {
  return parseKey(key).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
}
