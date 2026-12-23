import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { FitFlowService } from "../src/services/fitflowService.js";
import { MemoryStore } from "../src/store/memoryStore.js";

let server;
let base;

before(async () => {
  const service = new FitFlowService(new MemoryStore());
  await service.seedIfEmpty();
  server = createApp(service).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

async function call(path, options = {}) {
  const res = await fetch(`${base}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  return { status: res.status, body: await res.json() };
}

test("health endpoint", async () => {
  const { status, body } = await call("/api/health");
  assert.equal(status, 200);
  assert.equal(body.status, "ok");
});

test("habits list, create, check-in, delete over HTTP", async () => {
  const list = await call("/api/habits");
  assert.equal(list.status, 200);
  assert.ok(list.body.habits.length >= 4);

  const created = await call("/api/habits", {
    method: "POST",
    body: JSON.stringify({ name: "API habit", category: "Strength", targetPerWeek: 3, color: "peach", icon: "lift" }),
  });
  assert.equal(created.status, 201);
  const id = created.body.habit.id;

  const toggled = await call(`/api/habits/${id}/checkins`, { method: "POST", body: "{}" });
  assert.equal(toggled.body.habit.checkedToday, true);
  assert.equal(toggled.body.habit.currentStreak, 1);

  const removed = await call(`/api/habits/${id}`, { method: "DELETE" });
  assert.equal(removed.body.deleted, true);
});

test("validation and not-found errors are JSON with status", async () => {
  const bad = await call("/api/habits", { method: "POST", body: JSON.stringify({ name: "x" }) });
  assert.equal(bad.status, 400);
  assert.match(bad.body.error, /name/);

  const missing = await call("/api/habits/does-not-exist");
  assert.equal(missing.status, 404);

  const unknown = await call("/api/nope");
  assert.equal(unknown.status, 404);
});

test("goals and stats endpoints", async () => {
  const goals = await call("/api/goals");
  assert.equal(goals.status, 200);
  assert.ok(goals.body.goals.length >= 2);

  const stats = await call("/api/stats");
  assert.equal(stats.status, 200);
  assert.equal(stats.body.stats.week.length, 7);
});
