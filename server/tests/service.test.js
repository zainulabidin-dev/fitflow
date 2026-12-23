import test from "node:test";
import assert from "node:assert/strict";
import { FitFlowService } from "../src/services/fitflowService.js";
import { MemoryStore } from "../src/store/memoryStore.js";
import { todayKey } from "../src/utils/dates.js";

function freshService() { return new FitFlowService(new MemoryStore()); }

test("habit CRUD with validation", async () => {
  const service = freshService();
  const habit = await service.createHabit({ name: "Morning run", category: "Movement", targetPerWeek: 4, color: "cobalt", icon: "run" });
  assert.equal(habit.name, "Morning run");
  assert.equal(habit.currentStreak, 0);

  const updated = await service.updateHabit(habit.id, { targetPerWeek: 5 });
  assert.equal(updated.targetPerWeek, 5);

  await assert.rejects(() => service.createHabit({ name: "x" }), /name must be/);
  await assert.rejects(() => service.createHabit({ name: "Valid name", targetPerWeek: 9 }), /targetPerWeek/);
  await assert.rejects(() => service.createHabit({ name: "Valid name", category: "Nope" }), /category/);

  await service.deleteHabit(habit.id);
  await assert.rejects(() => service.getHabit(habit.id), /not found/);
});

test("check-in toggle adds, removes and rejects future dates", async () => {
  const service = freshService();
  const habit = await service.createHabit({ name: "Stretch" });
  const checked = await service.toggleCheckin(habit.id, todayKey());
  assert.equal(checked.checkedToday, true);
  assert.equal(checked.currentStreak, 1);

  const unchecked = await service.toggleCheckin(habit.id, todayKey());
  assert.equal(unchecked.checkedToday, false);
  assert.equal(unchecked.totalCheckins, 0);

  await assert.rejects(() => service.toggleCheckin(habit.id, "2999-01-01"), /future/);
  await assert.rejects(() => service.toggleCheckin(habit.id, "not-a-date"), /valid/);
});

test("search and category filter", async () => {
  const service = freshService();
  await service.createHabit({ name: "Morning run", category: "Movement" });
  await service.createHabit({ name: "Evening stretch", category: "Mobility" });
  assert.equal((await service.listHabits({ search: "run" })).length, 1);
  assert.equal((await service.listHabits({ category: "Mobility" })).length, 1);
  assert.equal((await service.listHabits()).length, 2);
});

test("goals: linked progress follows habit check-ins, manual progress clamps", async () => {
  const service = freshService();
  const habit = await service.createHabit({ name: "Morning run" });
  const linked = await service.createGoal({ title: "12 runs", targetCount: 12, habitId: habit.id });
  assert.equal(linked.progressCount, 0);
  await service.toggleCheckin(habit.id, todayKey());
  const [after] = await service.listGoals();
  assert.equal(after.progressCount, 1);
  assert.equal(after.linkedHabitName, "Morning run");
  await assert.rejects(() => service.adjustGoalProgress(linked.id, 1), /automatically/);

  const manual = await service.createGoal({ title: "Manual goal", targetCount: 3 });
  assert.equal((await service.adjustGoalProgress(manual.id, 5)).progressCount, 3);
  assert.equal((await service.adjustGoalProgress(manual.id, -9)).progressCount, 0);
});

test("stats aggregate habits, week and streaks; seed is labelled demo", async () => {
  const service = freshService();
  assert.equal(await service.seedIfEmpty(), true);
  assert.equal(await service.seedIfEmpty(), false);
  const habits = await service.listHabits();
  assert.ok(habits.length >= 4 && habits.every((h) => h.demo === true));
  const stats = await service.stats();
  assert.equal(stats.totalHabits, habits.length);
  assert.equal(stats.week.length, 7);
  assert.ok(stats.bestCurrentStreak >= 3);
  assert.ok(stats.weeklyTarget > 0);
});
