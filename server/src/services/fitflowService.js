import { randomUUID } from "node:crypto";
import { countInLastDays, currentStreak, isValidKey, lastNDays, longestStreak, todayKey } from "../utils/dates.js";
import { validateGoalInput, validateHabitInput, ValidationError } from "../utils/validation.js";
import { demoGoals, demoHabits } from "../store/seed.js";
import { buildCsvExport, buildJsonExport } from "../utils/exportData.js";
import { buildWeeklySummary } from "../utils/weeklySummary.js";

export class NotFoundError extends Error {
  constructor(message) { super(message); this.name = "NotFoundError"; this.status = 404; }
}

/** Attach derived fields (streaks, weekly progress) to a stored habit. */
export function decorateHabit(habit, endKey = todayKey()) {
  const checkins = [...new Set(habit.checkins || [])].sort();
  const weekCount = countInLastDays(checkins, 7, endKey);
  return {
    ...habit,
    checkins,
    checkedToday: checkins.includes(endKey),
    currentStreak: currentStreak(checkins, endKey),
    longestStreak: longestStreak(checkins),
    weekCount,
    weekProgress: habit.targetPerWeek ? Math.min(100, Math.round((weekCount / habit.targetPerWeek) * 100)) : 0,
    totalCheckins: checkins.length,
  };
}

/** Goal progress: linked goals count that habit's check-ins; unlinked goals use currentCount. */
export function decorateGoal(goal, habitsById = new Map()) {
  const linked = goal.habitId ? habitsById.get(goal.habitId) : null;
  const progressCount = linked ? (linked.checkins || []).length : goal.currentCount || 0;
  return {
    ...goal,
    linkedHabitName: linked ? linked.name : null,
    progressCount,
    progressPercent: goal.targetCount ? Math.min(100, Math.round((progressCount / goal.targetCount) * 100)) : 0,
    complete: progressCount >= goal.targetCount,
  };
}

export class FitFlowService {
  constructor(store) { this.store = store; }

  async seedIfEmpty() {
    const existing = await this.store.listHabits();
    if (existing.length > 0) return false;
    const created = [];
    for (const habit of demoHabits()) created.push(await this.createHabit(habit, { demo: true }));
    for (const goal of demoGoals(created)) await this.createGoal(goal, { demo: true });
    return true;
  }

  async listHabits({ search = "", category = "" } = {}) {
    const habits = await this.store.listHabits();
    const q = search.trim().toLowerCase();
    return habits
      .filter((h) => (!q || h.name.toLowerCase().includes(q)) && (!category || h.category === category))
      .map((h) => decorateHabit(h))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async getHabit(id) {
    const habit = await this.store.getHabit(id);
    if (!habit) throw new NotFoundError("Habit not found.");
    return decorateHabit(habit);
  }

  async createHabit(input, { demo = false } = {}) {
    const data = validateHabitInput(input);
    const habit = {
      id: randomUUID(), ...data, demo: demo || Boolean(input.demo),
      checkins: Array.isArray(input.checkins) ? [...new Set(input.checkins.filter(isValidKey))].sort() : [],
      createdAt: new Date().toISOString(),
    };
    return decorateHabit(await this.store.createHabit(habit));
  }

  async updateHabit(id, input) {
    await this.getHabit(id);
    const patch = validateHabitInput(input, { partial: true });
    return decorateHabit(await this.store.updateHabit(id, patch));
  }

  async deleteHabit(id) {
    const removed = await this.store.deleteHabit(id);
    if (!removed) throw new NotFoundError("Habit not found.");
    return { id, deleted: true };
  }

  /** Toggle a check-in for a date (defaults to today). Returns the decorated habit. */
  async toggleCheckin(id, date = todayKey()) {
    if (!isValidKey(date)) throw new ValidationError("date must be a valid YYYY-MM-DD date.");
    if (date > todayKey()) throw new ValidationError("You cannot check in for a future date.");
    const habit = await this.store.getHabit(id);
    if (!habit) throw new NotFoundError("Habit not found.");
    const set = new Set(habit.checkins || []);
    if (set.has(date)) set.delete(date); else set.add(date);
    const updated = await this.store.updateHabit(id, { checkins: [...set].sort() });
    return decorateHabit(updated);
  }

  async listGoals() {
    const [goals, habits] = await Promise.all([this.store.listGoals(), this.store.listHabits()]);
    const byId = new Map(habits.map((h) => [h.id, h]));
    return goals.map((g) => decorateGoal(g, byId)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async createGoal(input, { demo = false } = {}) {
    const data = validateGoalInput(input);
    if (data.habitId) await this.getHabit(data.habitId);
    const goal = {
      id: randomUUID(), title: data.title, targetCount: data.targetCount,
      habitId: data.habitId ?? null, currentCount: data.currentCount ?? 0,
      demo: demo || Boolean(input.demo), createdAt: new Date().toISOString(),
    };
    const created = await this.store.createGoal(goal);
    const habits = await this.store.listHabits();
    return decorateGoal(created, new Map(habits.map((h) => [h.id, h])));
  }

  async updateGoal(id, input) {
    const existing = await this.store.getGoal(id);
    if (!existing) throw new NotFoundError("Goal not found.");
    const patch = validateGoalInput(input, { partial: true });
    if (patch.habitId) await this.getHabit(patch.habitId);
    const updated = await this.store.updateGoal(id, patch);
    const habits = await this.store.listHabits();
    return decorateGoal(updated, new Map(habits.map((h) => [h.id, h])));
  }

  async adjustGoalProgress(id, delta) {
    const existing = await this.store.getGoal(id);
    if (!existing) throw new NotFoundError("Goal not found.");
    if (existing.habitId) throw new ValidationError("This goal tracks a habit automatically; check in on the habit instead.");
    const step = Number(delta);
    if (!Number.isInteger(step) || step === 0) throw new ValidationError("delta must be a non-zero whole number.");
    const next = Math.max(0, Math.min(existing.targetCount, (existing.currentCount || 0) + step));
    return this.updateGoal(id, { currentCount: next });
  }

  async deleteGoal(id) {
    const removed = await this.store.deleteGoal(id);
    if (!removed) throw new NotFoundError("Goal not found.");
    return { id, deleted: true };
  }

  /** Trailing-7-day summary vs the previous 7 days. `end` defaults to today. */
  async weeklySummary(endKey = todayKey()) {
    if (!isValidKey(endKey)) throw new ValidationError("end must be a valid YYYY-MM-DD date.");
    if (endKey > todayKey()) throw new ValidationError("end cannot be a future date.");
    const habits = (await this.store.listHabits()).map((h) => decorateHabit(h, endKey));
    return buildWeeklySummary(habits, endKey);
  }

  /** Export habits, goals and check-in logs as JSON (object) or CSV (string). */
  async exportData(format = "json") {
    if (!["json", "csv"].includes(format)) {
      throw new ValidationError("format must be json or csv.");
    }
    const [habits, goals] = await Promise.all([this.listHabits(), this.listGoals()]);
    return format === "csv" ? buildCsvExport(habits) : buildJsonExport({ habits, goals });
  }

  async stats() {
    const habits = (await this.store.listHabits()).map((h) => decorateHabit(h));
    const today = todayKey();
    const week = lastNDays(7, today).map((date) => ({
      date,
      count: habits.filter((h) => h.checkins.includes(date)).length,
    }));
    const weeklyTarget = habits.reduce((sum, h) => sum + h.targetPerWeek, 0);
    const weeklyDone = habits.reduce((sum, h) => sum + h.weekCount, 0);
    return {
      totalHabits: habits.length,
      checkedToday: habits.filter((h) => h.checkedToday).length,
      todayPercent: habits.length ? Math.round((habits.filter((h) => h.checkedToday).length / habits.length) * 100) : 0,
      bestCurrentStreak: habits.reduce((max, h) => Math.max(max, h.currentStreak), 0),
      totalCheckins: habits.reduce((sum, h) => sum + h.totalCheckins, 0),
      weeklyDone,
      weeklyTarget,
      weeklyPercent: weeklyTarget ? Math.min(100, Math.round((weeklyDone / weeklyTarget) * 100)) : 0,
      week,
    };
  }
}
