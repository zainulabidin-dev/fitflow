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

/** Trailing-7-day summary vs the previous 7 days. Mirrors the server's
 * buildWeeklySummary (GET /api/stats/weekly) so local mode matches. */
export function computeWeeklySummary(habits, endKey = todayKey()) {
  const days = lastNDays(7, endKey);
  const window = new Set(days);
  const previousWindow = new Set(lastNDays(7, addDays(endKey, -7)));
  const enriched = habits.map((h) => {
    const checkins = h.checkins || [];
    const weekCount = checkins.filter((k) => window.has(k)).length;
    return {
      ...h,
      weekCount,
      weekProgress: h.targetPerWeek
        ? Math.min(100, Math.round((weekCount / h.targetPerWeek) * 100)) : 0,
      previousWeekCount: checkins.filter((k) => previousWindow.has(k)).length,
    };
  });
  const byDay = days.map((date) => ({
    date,
    count: enriched.filter((h) => (h.checkins || []).includes(date)).length,
  }));
  const checkins = enriched.reduce((s, h) => s + h.weekCount, 0);
  const previousCheckins = enriched.reduce((s, h) => s + h.previousWeekCount, 0);
  const target = enriched.reduce((s, h) => s + h.targetPerWeek, 0);
  const change = checkins - previousCheckins;
  const best = byDay.reduce((top, d) => (d.count > (top?.count ?? -1) ? d : top), null);
  const categories = new Map();
  for (const h of enriched) {
    const entry = categories.get(h.category) ||
      { category: h.category, habits: 0, checkins: 0, target: 0 };
    entry.habits += 1; entry.checkins += h.weekCount; entry.target += h.targetPerWeek;
    categories.set(h.category, entry);
  }
  return {
    window: { start: days[0], end: endKey, previousStart: addDays(endKey, -13), previousEnd: addDays(endKey, -7) },
    totals: {
      habits: enriched.length, checkins, target,
      completionPercent: target ? Math.min(100, Math.round((checkins / target) * 100)) : 0,
      activeDays: byDay.filter((d) => d.count > 0).length,
      averagePerDay: Math.round((checkins / 7) * 10) / 10,
      habitsMeetingTarget: enriched.filter((h) => h.weekCount >= h.targetPerWeek).length,
    },
    previous: {
      checkins: previousCheckins, change,
      changePercent: previousCheckins ? Math.round((change / previousCheckins) * 100) : null,
    },
    bestDay: best && best.count > 0 ? best : null,
    byDay,
    byCategory: [...categories.values()]
      .map((c) => ({ ...c, completionPercent: c.target ? Math.min(100, Math.round((c.checkins / c.target) * 100)) : 0 }))
      .sort((a, b) => b.checkins - a.checkins || a.category.localeCompare(b.category)),
    habits: enriched
      .map((h) => ({
        id: h.id, name: h.name, category: h.category, demo: Boolean(h.demo),
        targetPerWeek: h.targetPerWeek, weekCount: h.weekCount,
        weekProgress: h.weekProgress, currentStreak: h.currentStreak,
        metTarget: h.weekCount >= h.targetPerWeek,
      }))
      .sort((a, b) => b.weekProgress - a.weekProgress || a.name.localeCompare(b.name)),
  };
}
