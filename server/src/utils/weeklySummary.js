import { addDays, countInLastDays, lastNDays, todayKey } from "./dates.js";

// Weekly summary: trailing 7 days ending on endKey (inclusive) compared with
// the 7 days before that. Pure function over decorated habits (each needs
// checkins, targetPerWeek, category, weekCount/weekProgress/currentStreak
// computed for endKey) so it is unit-testable without a store.
export function buildWeeklySummary(habits, endKey = todayKey()) {
  const days = lastNDays(7, endKey);
  const previousEnd = addDays(endKey, -7);
  const byDay = days.map((date) => ({
    date,
    count: habits.filter((h) => (h.checkins || []).includes(date)).length,
  }));
  const checkins = habits.reduce((sum, h) => sum + h.weekCount, 0);
  const previousCheckins = habits.reduce(
    (sum, h) => sum + countInLastDays(h.checkins || [], 7, previousEnd), 0);
  const target = habits.reduce((sum, h) => sum + h.targetPerWeek, 0);
  const change = checkins - previousCheckins;
  const best = byDay.reduce((top, day) => (day.count > (top?.count ?? -1) ? day : top), null);

  const categories = new Map();
  for (const habit of habits) {
    const entry = categories.get(habit.category) ||
      { category: habit.category, habits: 0, checkins: 0, target: 0 };
    entry.habits += 1;
    entry.checkins += habit.weekCount;
    entry.target += habit.targetPerWeek;
    categories.set(habit.category, entry);
  }

  return {
    window: {
      start: days[0], end: endKey,
      previousStart: addDays(endKey, -13), previousEnd,
    },
    totals: {
      habits: habits.length,
      checkins,
      target,
      // Capped at 100 for display; `checkins` keeps the raw count.
      completionPercent: target ? Math.min(100, Math.round((checkins / target) * 100)) : 0,
      activeDays: byDay.filter((d) => d.count > 0).length,
      averagePerDay: Math.round((checkins / 7) * 10) / 10,
      habitsMeetingTarget: habits.filter((h) => h.weekCount >= h.targetPerWeek).length,
    },
    previous: {
      checkins: previousCheckins,
      change,
      // Null (not Infinity/NaN) when there is no previous-week baseline.
      changePercent: previousCheckins
        ? Math.round((change / previousCheckins) * 100) : null,
    },
    bestDay: best && best.count > 0 ? best : null,
    byDay,
    byCategory: [...categories.values()]
      .map((c) => ({
        ...c,
        completionPercent: c.target
          ? Math.min(100, Math.round((c.checkins / c.target) * 100)) : 0,
      }))
      .sort((a, b) => b.checkins - a.checkins || a.category.localeCompare(b.category)),
    habits: habits
      .map((h) => ({
        id: h.id, name: h.name, category: h.category, demo: Boolean(h.demo),
        targetPerWeek: h.targetPerWeek, weekCount: h.weekCount,
        weekProgress: h.weekProgress, currentStreak: h.currentStreak,
        metTarget: h.weekCount >= h.targetPerWeek,
      }))
      .sort((a, b) => b.weekProgress - a.weekProgress || a.name.localeCompare(b.name)),
  };
}
