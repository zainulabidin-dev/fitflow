import { addDays, todayKey } from "./habits.js";

// Local-persistence fallback repository. Used when the API is unreachable so
// the app still works fully offline / as a static demo. Same async interface
// as the remote repository in api.js.
const STORAGE_KEY = "fitflow:v1";

function seedState() {
  const today = todayKey();
  const daysAgo = (list) => list.map((n) => addDays(today, -n)).sort();
  const habits = [
    { id: "demo-run", name: "Morning run", category: "Movement", targetPerWeek: 4, color: "cobalt", icon: "run", demo: true, checkins: daysAgo([0, 1, 2, 4, 5, 7, 9, 11]), createdAt: new Date().toISOString() },
    { id: "demo-strength", name: "Strength session", category: "Strength", targetPerWeek: 3, color: "charcoal", icon: "lift", demo: true, checkins: daysAgo([1, 3, 6, 8, 10]), createdAt: new Date().toISOString() },
    { id: "demo-stretch", name: "Ten-minute stretch", category: "Mobility", targetPerWeek: 5, color: "peach", icon: "stretch", demo: true, checkins: daysAgo([0, 1, 2, 3, 4, 6]), createdAt: new Date().toISOString() },
    { id: "demo-winddown", name: "Evening wind-down", category: "Sleep routine", targetPerWeek: 7, color: "violet", icon: "moon", demo: true, checkins: daysAgo([0, 1, 3, 4, 5]), createdAt: new Date().toISOString() },
  ];
  const goals = [
    { id: "demo-goal-runs", title: "12 morning runs this month", targetCount: 12, habitId: "demo-run", currentCount: 0, demo: true, createdAt: new Date().toISOString() },
    { id: "demo-goal-stretch", title: "20 stretch sessions", targetCount: 20, habitId: null, currentCount: 6, demo: true, createdAt: new Date().toISOString() },
  ];
  return { habits, goals };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* corrupted storage falls through to a fresh seed */ }
  const state = seedState();
  save(state);
  return state;
}

function save(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage full/blocked: keep in-memory */ }
}

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random()}`);

export const localRepository = {
  mode: "local",
  async listHabits() { return load().habits; },
  async createHabit(input) {
    const state = load();
    const habit = { id: newId(), checkins: [], demo: false, createdAt: new Date().toISOString(), ...input };
    state.habits.push(habit); save(state); return habit;
  },
  async updateHabit(id, patch) {
    const state = load();
    const habit = state.habits.find((h) => h.id === id);
    if (!habit) throw new Error("Habit not found.");
    Object.assign(habit, patch); save(state); return habit;
  },
  async deleteHabit(id) {
    const state = load();
    state.habits = state.habits.filter((h) => h.id !== id); save(state);
  },
  async toggleCheckin(id, date = todayKey()) {
    const state = load();
    const habit = state.habits.find((h) => h.id === id);
    if (!habit) throw new Error("Habit not found.");
    const set = new Set(habit.checkins);
    if (set.has(date)) set.delete(date); else set.add(date);
    habit.checkins = [...set].sort(); save(state); return habit;
  },
  async listGoals() { return load().goals; },
  async createGoal(input) {
    const state = load();
    const goal = { id: newId(), currentCount: 0, demo: false, createdAt: new Date().toISOString(), ...input };
    state.goals.push(goal); save(state); return goal;
  },
  async updateGoal(id, patch) {
    const state = load();
    const goal = state.goals.find((g) => g.id === id);
    if (!goal) throw new Error("Goal not found.");
    Object.assign(goal, patch); save(state); return goal;
  },
  async adjustGoalProgress(id, delta) {
    const state = load();
    const goal = state.goals.find((g) => g.id === id);
    if (!goal) throw new Error("Goal not found.");
    goal.currentCount = Math.max(0, Math.min(goal.targetCount, (goal.currentCount || 0) + delta));
    save(state); return goal;
  },
  async deleteGoal(id) {
    const state = load();
    state.goals = state.goals.filter((g) => g.id !== id); save(state);
  },
};
