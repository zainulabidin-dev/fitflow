import test from "node:test";
import assert from "node:assert/strict";
import { addDays, countInLastDays, currentStreak, isValidKey, lastNDays, longestStreak } from "../src/utils/dates.js";

test("currentStreak counts consecutive days ending today", () => {
  assert.equal(currentStreak(["2026-12-21", "2026-12-22", "2026-12-23"], "2026-12-23"), 3);
});

test("currentStreak survives an unchecked today (counts from yesterday)", () => {
  assert.equal(currentStreak(["2026-12-21", "2026-12-22"], "2026-12-23"), 2);
});

test("currentStreak is 0 when neither today nor yesterday is checked", () => {
  assert.equal(currentStreak(["2026-12-20"], "2026-12-23"), 0);
  assert.equal(currentStreak([], "2026-12-23"), 0);
});

test("currentStreak stops at a gap", () => {
  assert.equal(currentStreak(["2026-12-19", "2026-12-22", "2026-12-23"], "2026-12-23"), 2);
});

test("longestStreak finds the best run across gaps and duplicates", () => {
  assert.equal(longestStreak(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-03", "2026-12-05", "2026-12-06"]), 3);
  assert.equal(longestStreak([]), 0);
});

test("streaks cross month and year boundaries", () => {
  assert.equal(currentStreak(["2026-12-31", "2027-01-01"], "2027-01-01"), 2);
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
});

test("lastNDays and countInLastDays use a trailing window", () => {
  assert.deepEqual(lastNDays(3, "2026-12-23"), ["2026-12-21", "2026-12-22", "2026-12-23"]);
  assert.equal(countInLastDays(["2026-12-16", "2026-12-17", "2026-12-23"], 7, "2026-12-23"), 2);
});

test("isValidKey rejects malformed and impossible dates", () => {
  assert.equal(isValidKey("2026-12-23"), true);
  assert.equal(isValidKey("2026-02-30"), false);
  assert.equal(isValidKey("23-12-2026"), false);
  assert.equal(isValidKey(null), false);
});
