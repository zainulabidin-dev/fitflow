import mongoose from "mongoose";

// MongoDB repository implementing the same interface as MemoryStore.
// Enabled by setting MONGODB_URI. Business logic never imports this file
// directly; the store is injected into FitFlowService.
const habitSchema = new mongoose.Schema(
  {
    _id: { type: String },
    name: String, category: String, targetPerWeek: Number,
    color: String, icon: String, demo: { type: Boolean, default: false },
    checkins: { type: [String], default: [] },
  },
  { timestamps: true }
);
const goalSchema = new mongoose.Schema(
  {
    _id: { type: String },
    title: String, targetCount: Number, currentCount: { type: Number, default: 0 },
    habitId: { type: String, default: null }, demo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : doc;
  const { _id, __v, ...rest } = obj;
  return { id: _id, ...rest };
}

export class MongoStore {
  constructor(uri) {
    this.uri = uri;
    this.Habit = mongoose.models.FitFlowHabit || mongoose.model("FitFlowHabit", habitSchema);
    this.Goal = mongoose.models.FitFlowGoal || mongoose.model("FitFlowGoal", goalSchema);
  }

  async connect() {
    if (mongoose.connection.readyState === 0) await mongoose.connect(this.uri);
  }

  async listHabits() { return (await this.Habit.find().lean()).map(toPlain); }
  async getHabit(id) { return toPlain(await this.Habit.findById(id).lean()); }
  async createHabit(habit) { const { id, ...rest } = habit; return toPlain(await this.Habit.create({ _id: id, ...rest })); }
  async updateHabit(id, patch) { return toPlain(await this.Habit.findByIdAndUpdate(id, patch, { new: true }).lean()); }
  async deleteHabit(id) { return Boolean(await this.Habit.findByIdAndDelete(id)); }

  async listGoals() { return (await this.Goal.find().lean()).map(toPlain); }
  async getGoal(id) { return toPlain(await this.Goal.findById(id).lean()); }
  async createGoal(goal) { const { id, ...rest } = goal; return toPlain(await this.Goal.create({ _id: id, ...rest })); }
  async updateGoal(id, patch) { return toPlain(await this.Goal.findByIdAndUpdate(id, patch, { new: true }).lean()); }
  async deleteGoal(id) { return Boolean(await this.Goal.findByIdAndDelete(id)); }
}
