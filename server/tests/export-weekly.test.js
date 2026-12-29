import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { FitFlowService } from "../src/services/fitflowService.js";
import { MemoryStore } from "../src/store/memoryStore.js";
import { buildCsvExport, buildJsonExport } from "../src/utils/exportData.js";
import { addDays, todayKey } from "../src/utils/dates.js";

const today = todayKey();
const ago = (n) => addDays(today, -n);

test("weekly summary compares trailing 7 days with the previous 7", async () => {
  const service = new FitFlowService(new MemoryStore());
  await service.createHabit({
    name: "Run", category: "Movement", targetPerWeek: 2,
    checkins: [ago(0), ago(1), ago(8)], // 2 this week, 1 previous week
  });
  await service.createHabit({
    name: "Stretch", category: "Mobility", targetPerWeek: 5,
    checkins: [ago(0)], // 1 this week, 0 previous
  });
  const summary = await service.weeklySummary();
  assert.equal(summary.window.end, today);
  assert.equal(summary.window.start, ago(6));
  assert.equal(summary.totals.checkins, 3);
  assert.equal(summary.totals.target, 7);
  assert.equal(summary.totals.completionPercent, 43);
  assert.equal(summary.totals.activeDays, 2);
  assert.equal(summary.totals.habitsMeetingTarget, 1);
  assert.equal(summary.previous.checkins, 1);
  assert.equal(summary.previous.change, 2);
  assert.equal(summary.previous.changePercent, 200);
  assert.deepEqual(summary.bestDay, { date: today, count: 2 });
  assert.equal(summary.byDay.length, 7);
  assert.equal(summary.byCategory[0].category, "Movement");
  assert.equal(summary.habits[0].name, "Run");
  assert.equal(summary.habits[0].metTarget, true);
});

test("weekly summary handles empty data and validates the end date", async () => {
  const service = new FitFlowService(new MemoryStore());
  const summary = await service.weeklySummary();
  assert.equal(summary.totals.checkins, 0);
  assert.equal(summary.totals.completionPercent, 0);
  assert.equal(summary.previous.changePercent, null);
  assert.equal(summary.bestDay, null);
  await assert.rejects(() => service.weeklySummary("2999-01-01"), /future/);
  await assert.rejects(() => service.weeklySummary("not-a-date"), /valid/);
});

test("JSON export keeps demo labels and flattens logs", async () => {
  const service = new FitFlowService(new MemoryStore());
  await service.seedIfEmpty();
  const data = await service.exportData("json");
  assert.equal(data.app, "FitFlow");
  assert.equal(data.demoDataIncluded, true);
  assert.ok(data.habits.every((h) => h.demo === true));
  assert.ok(data.logs.length > 0);
  assert.ok(data.logs.every((row) => row.demo === true && row.checkedIn === true));
  assert.ok(data.goals.length >= 2);
  await assert.rejects(() => service.exportData("xml"), /format must be/);
});

test("CSV export escapes quotes/commas, guards formulas, includes logless habits", () => {
  const csv = buildCsvExport([
    { id: "1", name: '=Run, "fast"', category: "Movement", targetPerWeek: 3, demo: true, checkins: ["2026-12-01"] },
    { id: "2", name: "No logs yet", category: "Other", targetPerWeek: 1, demo: false, checkins: [] },
  ]);
  const lines = csv.trimEnd().split("\r\n");
  assert.equal(lines[0], "date,habit_id,habit_name,category,target_per_week,demo,checked_in");
  assert.ok(lines.some((l) => l.includes(`"'=Run, ""fast"""`) && l.endsWith(",true,true")));
  assert.ok(lines.some((l) => l.startsWith(",2,No logs yet") && l.endsWith(",false,false")));
  const json = buildJsonExport({ habits: [], goals: [], exportedAt: "2026-12-29T00:00:00.000Z" });
  assert.equal(json.demoDataIncluded, false);
  assert.deepEqual(json.logs, []);
});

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

test("weekly summary and export endpoints over HTTP", async () => {
  const weekly = await fetch(`${base}/api/stats/weekly`);
  assert.equal(weekly.status, 200);
  const { summary } = await weekly.json();
  assert.equal(summary.byDay.length, 7);
  assert.ok(summary.totals.checkins > 0);

  const badEnd = await fetch(`${base}/api/stats/weekly?end=2999-01-01`);
  assert.equal(badEnd.status, 400);

  const jsonRes = await fetch(`${base}/api/export?format=json`);
  assert.equal(jsonRes.status, 200);
  assert.match(jsonRes.headers.get("content-disposition"), /attachment; filename="fitflow-export-.*\.json"/);
  assert.equal((await jsonRes.json()).demoDataIncluded, true);

  const csvRes = await fetch(`${base}/api/export?format=csv`);
  assert.equal(csvRes.status, 200);
  assert.match(csvRes.headers.get("content-type"), /text\/csv/);
  assert.match(csvRes.headers.get("content-disposition"), /\.csv"/);
  const csv = await csvRes.text();
  assert.ok(csv.startsWith("date,habit_id,habit_name,"));
  assert.ok(csv.includes("Morning run"));

  const badFormat = await fetch(`${base}/api/export?format=xml`);
  assert.equal(badFormat.status, 400);
});
