import { useEffect, useMemo, useState } from "react";
import { initTilt } from "../lib/tilt.js";
import Header from "../components/Header.jsx";
import StatsOverview from "../components/StatsOverview.jsx";
import WeeklyChart from "../components/WeeklyChart.jsx";
import WeeklySummary from "../components/WeeklySummary.jsx";
import SearchFilter from "../components/SearchFilter.jsx";
import HabitCard from "../components/HabitCard.jsx";
import HabitForm from "../components/HabitForm.jsx";
import GoalSection from "../components/GoalSection.jsx";
import { EmptyHabits, ErrorState, LoadingState } from "../components/StateViews.jsx";

export default function DashboardView({ flow }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("created");
  const [incompleteOnly, setIncompleteOnly] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  useEffect(() => initTilt(), []);

  const visibleHabits = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = flow.habits.filter(
      (h) => (!q || h.name.toLowerCase().includes(q)) &&
        (!category || h.category === category) &&
        (!incompleteOnly || !h.checkedToday)
    );
    const sorted = [...filtered];
    if (sort === "streak") sorted.sort((a, b) => b.currentStreak - a.currentStreak);
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "unchecked") sorted.sort((a, b) => Number(a.checkedToday) - Number(b.checkedToday));
    return sorted;
  }, [flow.habits, search, category, sort, incompleteOnly]);

  if (flow.status === "loading") return <main className="shell" id="main-content"><Header mode={flow.mode} /><LoadingState /></main>;
  if (flow.status === "error") return <main className="shell" id="main-content"><Header mode={flow.mode} /><ErrorState message={flow.error} onRetry={flow.retry} /></main>;

  const closeForm = () => { setFormOpen(false); setEditing(null); };

  return (
    <main className="shell" id="main-content" tabIndex={-1}>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Header mode={flow.mode} />

      {flow.mode === "local" && (
        <p className="mode-banner" role="note">
          Demo mode: the FitFlow API is not reachable, so habits are saved in this
          browser only. Start the server to use the full-stack API.
        </p>
      )}
      {flow.error && <p className="error-banner" role="alert">{flow.error}</p>}
      {flow.notice && (
        <p className="notice-banner" role="status">
          {flow.notice}{" "}
          <button type="button" className="ghost-btn" onClick={flow.clearNotice} aria-label="Dismiss message">Dismiss</button>
        </p>
      )}

      <StatsOverview stats={flow.stats} />
      <WeeklyChart week={flow.stats.week} totalHabits={flow.stats.totalHabits} />
      <WeeklySummary summary={flow.weeklySummary} habits={flow.habits} goals={flow.goals} />

      <section className="panel" aria-labelledby="habits-heading">
        <div className="panel-head">
          <h2 id="habits-heading"><span className="panel-index">03</span> Your habits</h2>
          <button type="button" className="primary-btn" onClick={() => { setEditing(null); setFormOpen((open) => !open); }}>
            {formOpen && !editing ? "Close form" : "+ Add habit"}
          </button>
        </div>

        {(formOpen || editing) && (
          <HabitForm
            key={editing ? editing.id : "new"}
            initial={editing}
            onCancel={closeForm}
            onSubmit={(input) => {
              if (editing) flow.updateHabit(editing.id, input);
              else flow.createHabit(input);
              closeForm();
            }}
          />
        )}

        <SearchFilter search={search} setSearch={setSearch} category={category}
          setCategory={setCategory} sort={sort} setSort={setSort}
          incompleteOnly={incompleteOnly} setIncompleteOnly={setIncompleteOnly}
          incompleteCount={flow.habits.filter((habit) => !habit.checkedToday).length} />
        <p className="sr-only" role="status">
          Showing {visibleHabits.length} of {flow.habits.length} habits
        </p>

        {visibleHabits.length === 0 ? (
          <EmptyHabits
            filtered={flow.habits.length > 0}
            onAdd={() => setFormOpen(true)}
            onClearFilters={() => { setSearch(""); setCategory(""); setIncompleteOnly(false); }}
          />
        ) : (
          <div className="habit-grid">
            {visibleHabits.map((habit) => (
              <HabitCard key={habit.id} habit={habit}
                onToggle={flow.toggleCheckin}
                onEdit={(h) => { setEditing(h); setFormOpen(false); }}
                onDelete={(h) => { if (window.confirm(`Delete “${h.name}” and its check-ins?`)) flow.deleteHabit(h.id); }} />
            ))}
          </div>
        )}
      </section>

      <GoalSection goals={flow.goals} habits={flow.habits}
        onCreate={flow.createGoal} onAdjust={flow.adjustGoal}
        onDelete={(goal) => { if (window.confirm(`Delete goal “${goal.title}”?`)) flow.deleteGoal(goal.id); }} />

      <footer className="footer">
        <p>FitFlow tracks the habits you choose to log — it does not give medical or health advice.</p>
        <p>Built by Zain Ul Abidin · Full-Stack / MERN Stack Developer</p>
      </footer>
    </main>
  );
}
