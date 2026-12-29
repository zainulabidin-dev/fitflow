import { useState } from "react";

export default function GoalSection({ goals, habits, onCreate, onAdjust, onDelete }) {
  const [title, setTitle] = useState("");
  const [targetCount, setTargetCount] = useState(10);
  const [habitId, setHabitId] = useState("");
  const [formError, setFormError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (title.trim().length < 2) { setFormError("Give the goal a title of at least 2 characters."); return; }
    onCreate({ title: title.trim(), targetCount: Number(targetCount), habitId: habitId || null });
    setTitle(""); setTargetCount(10); setHabitId(""); setFormError("");
  }

  return (
    <section className="panel" aria-labelledby="goals-heading">
      <div className="panel-head">
        <h2 id="goals-heading"><span className="panel-index">04</span> Goals</h2>
        <p>Linked goals count habit check-ins automatically</p>
      </div>

      {goals.length === 0 ? (
        <p className="empty-note">No goals yet. Set one below — a number you can count toward.</p>
      ) : (
        <ul className="goal-list">
          {goals.map((goal) => (
            <li key={goal.id} className="goal-card">
              <div className="goal-top">
                <div>
                  <h3>{goal.title}{goal.demo ? <span className="demo-badge">demo</span> : null}</h3>
                  <p>{goal.linkedHabitName ? `Tracks “${goal.linkedHabitName}” check-ins` : "Manual count"}
                    {goal.complete ? " · complete ✓" : ""}</p>
                </div>
                <p className="goal-count">{goal.progressCount}<span>/{goal.targetCount}</span></p>
              </div>
              <div className="progress progress--peach" role="progressbar" aria-valuenow={goal.progressPercent}
                aria-valuemin="0" aria-valuemax="100" aria-label={`${goal.title} progress ${goal.progressPercent} percent`}>
                <span style={{ width: `${goal.progressPercent}%` }} />
              </div>
              <div className="goal-actions">
                {!goal.habitId && (
                  <>
                    <button type="button" className="ghost-btn" onClick={() => onAdjust(goal.id, -1)} aria-label={`Decrease ${goal.title} by one`}>−1</button>
                    <button type="button" className="ghost-btn" onClick={() => onAdjust(goal.id, 1)} aria-label={`Increase ${goal.title} by one`}>+1</button>
                  </>
                )}
                <button type="button" className="ghost-btn ghost-btn--danger" onClick={() => onDelete(goal)} aria-label={`Delete goal ${goal.title}`}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form className="goal-form" onSubmit={handleSubmit} aria-label="Add a goal">
        <h3>Set a goal</h3>
        {formError && <p className="form-error" role="alert" id="goal-form-error">{formError}</p>}
        <label className="field">
          <span>Goal title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 12 morning runs this month" maxLength={80} required aria-label="Goal title" aria-invalid={Boolean(formError)} aria-describedby={formError ? "goal-form-error" : undefined} />
        </label>
        <div className="form-row">
          <label className="field">
            <span>Target count</span>
            <input type="number" min="1" max="1000" value={targetCount} onChange={(e) => setTargetCount(e.target.value)} aria-label="Goal target count" />
          </label>
          <label className="field field--grow">
            <span>Track a habit (optional)</span>
            <select value={habitId} onChange={(e) => setHabitId(e.target.value)} aria-label="Habit this goal tracks">
              <option value="">Manual count instead</option>
              {habits.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
            </select>
          </label>
        </div>
        <button type="submit" className="primary-btn">Add goal</button>
      </form>
    </section>
  );
}
