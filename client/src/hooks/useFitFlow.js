import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { resolveRepository } from "../lib/api.js";
import { computeStats, computeWeeklySummary, decorateGoal, decorateHabit } from "../lib/habits.js";

/**
 * Owns all FitFlow state. Resolves the data repository once (API when
 * reachable, local persistence otherwise), then exposes habits, goals,
 * derived stats and mutation helpers to the view.
 */
export function useFitFlow() {
  const repoRef = useRef(null);
  const [mode, setMode] = useState(null); // "api" | "local"
  const [habits, setHabits] = useState([]);
  const [goals, setGoals] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    const repo = repoRef.current;
    const [rawHabits, rawGoals] = await Promise.all([repo.listHabits(), repo.listGoals()]);
    setHabits(rawHabits.map((h) => decorateHabit(h)));
    setGoals(rawGoals.map((g) => decorateGoal(g, rawHabits)));
  }, []);

  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      repoRef.current = await resolveRepository();
      setMode(repoRef.current.mode);
      await refresh();
      setStatus("ready");
    } catch (err) {
      setError(err.message || "Could not load your habits.");
      setStatus("error");
    }
  }, [refresh]);

  useEffect(() => { load(); }, [load]);

  const run = useCallback(async (action, successMessage) => {
    try {
      await action(repoRef.current);
      await refresh();
      if (successMessage) setNotice(successMessage);
      setError("");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    }
  }, [refresh]);

  const stats = useMemo(() => computeStats(habits), [habits]);
  const weeklySummary = useMemo(() => computeWeeklySummary(habits), [habits]);

  return {
    mode, habits, goals, stats, weeklySummary, status, error, notice,
    clearNotice: () => setNotice(""),
    retry: load,
    createHabit: (input) => run((r) => r.createHabit(input), "Habit added. First check-in is yours to take."),
    updateHabit: (id, patch) => run((r) => r.updateHabit(id, patch), "Habit updated."),
    deleteHabit: (id) => run((r) => r.deleteHabit(id), "Habit deleted."),
    toggleCheckin: (id, date) => run((r) => r.toggleCheckin(id, date)),
    createGoal: (input) => run((r) => r.createGoal(input), "Goal set. Small steps, counted."),
    adjustGoal: (id, delta) => run((r) => r.adjustGoalProgress(id, delta)),
    deleteGoal: (id) => run((r) => r.deleteGoal(id), "Goal deleted."),
  };
}
