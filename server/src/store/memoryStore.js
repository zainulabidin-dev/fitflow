// In-memory repository. Default zero-setup mode; data resets on restart.
export class MemoryStore {
  constructor() {
    this.habits = new Map();
    this.goals = new Map();
  }

  async listHabits() { return [...this.habits.values()].map((h) => structuredClone(h)); }
  async getHabit(id) { const h = this.habits.get(id); return h ? structuredClone(h) : null; }
  async createHabit(habit) { this.habits.set(habit.id, structuredClone(habit)); return structuredClone(habit); }
  async updateHabit(id, patch) {
    const existing = this.habits.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...patch, id };
    this.habits.set(id, structuredClone(updated));
    return structuredClone(updated);
  }
  async deleteHabit(id) { return this.habits.delete(id); }

  async listGoals() { return [...this.goals.values()].map((g) => structuredClone(g)); }
  async getGoal(id) { const g = this.goals.get(id); return g ? structuredClone(g) : null; }
  async createGoal(goal) { this.goals.set(goal.id, structuredClone(goal)); return structuredClone(goal); }
  async updateGoal(id, patch) {
    const existing = this.goals.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...patch, id };
    this.goals.set(id, structuredClone(updated));
    return structuredClone(updated);
  }
  async deleteGoal(id) { return this.goals.delete(id); }
}
