import { addDays, todayKey } from "../utils/dates.js";

// Demo seed data. Dates are generated relative to "today" so streaks and the
// weekly chart always look alive in a fresh demo. Every record is flagged
// demo: true and labelled as demo in the UI. This is sample data, not real
// user activity, and it makes no health claims.
export function demoHabits(now = new Date()) {
  const today = todayKey(now);
  const daysAgo = (list) => list.map((n) => addDays(today, -n)).sort();
  return [
    {
      name: "Morning run", category: "Movement", targetPerWeek: 4,
      color: "cobalt", icon: "run", demo: true,
      checkins: daysAgo([0, 1, 2, 4, 5, 7, 9, 11]),
    },
    {
      name: "Strength session", category: "Strength", targetPerWeek: 3,
      color: "charcoal", icon: "lift", demo: true,
      checkins: daysAgo([1, 3, 6, 8, 10]),
    },
    {
      name: "Ten-minute stretch", category: "Mobility", targetPerWeek: 5,
      color: "peach", icon: "stretch", demo: true,
      checkins: daysAgo([0, 1, 2, 3, 4, 6]),
    },
    {
      name: "Evening wind-down", category: "Sleep routine", targetPerWeek: 7,
      color: "violet", icon: "moon", demo: true,
      checkins: daysAgo([0, 1, 3, 4, 5]),
    },
  ];
}

export function demoGoals(habits) {
  const run = habits.find((h) => h.name === "Morning run");
  return [
    { title: "12 morning runs this month", targetCount: 12, habitId: run ? run.id : null, currentCount: 0, demo: true },
    { title: "20 stretch sessions", targetCount: 20, habitId: null, currentCount: 6, demo: true },
  ];
}
