import { dayLabel } from "../lib/habits.js";
import { downloadExport } from "../lib/exportData.js";

/**
 * Weekly summary (trailing 7 days vs the previous 7) plus CSV/JSON export
 * of habits and check-in logs. Export is generated from the data already on
 * screen, so it works in API mode and local demo mode alike; demo records
 * stay labelled demo in the file.
 */
export default function WeeklySummary({ summary, habits, goals }) {
  const { totals, previous, bestDay, byCategory, habits: rows } = summary;
  const changeText = previous.changePercent === null
    ? (totals.checkins > 0 ? "First week with check-ins — no previous week to compare." : "No check-ins yet this week.")
    : `${previous.change >= 0 ? "▲" : "▼"} ${Math.abs(previous.change)} check-ins (${previous.change >= 0 ? "+" : ""}${previous.changePercent}%) vs the previous 7 days.`;

  return (
    <section className="panel" aria-labelledby="weekly-summary-heading">
      <div className="panel-head">
        <h2 id="weekly-summary-heading"><span className="panel-index">02</span> Weekly summary</h2>
        <p>{summary.window.start} to {summary.window.end} (last 7 days)</p>
      </div>

      <div className="summary-grid">
        <article className="summary-card" data-tilt>
          <p className="stat-label">Completion</p>
          <p className="stat-value">{totals.completionPercent}%</p>
          <p className="stat-sub">{totals.checkins} of {totals.target} targeted check-ins</p>
        </article>
        <article className="summary-card" data-tilt>
          <p className="stat-label">Active days</p>
          <p className="stat-value">{totals.activeDays}/7</p>
          <p className="stat-sub">{totals.averagePerDay} check-ins per day on average</p>
        </article>
        <article className="summary-card" data-tilt>
          <p className="stat-label">Best day</p>
          <p className="stat-value">{bestDay ? dayLabel(bestDay.date) : "—"}</p>
          <p className="stat-sub">{bestDay ? `${bestDay.count} check-ins on ${bestDay.date}` : "No check-ins this week"}</p>
        </article>
        <article className="summary-card" data-tilt>
          <p className="stat-label">Habits on target</p>
          <p className="stat-value">{totals.habitsMeetingTarget}/{totals.habits}</p>
          <p className="stat-sub">met their weekly target</p>
        </article>
      </div>
      <p className="summary-change" role="status">{changeText}</p>

      {rows.length === 0 ? (
        <p className="empty-note">Add a habit to start your weekly summary.</p>
      ) : (
        <div className="summary-tables">
          <div>
            <h3 className="summary-subhead">By habit</h3>
            <ul className="summary-list">
              {rows.map((row) => (
                <li key={row.id}>
                  <span>{row.name}{row.demo ? <span className="demo-badge">demo</span> : null}</span>
                  <span>{row.weekCount}/{row.targetPerWeek} · {row.weekProgress}%{row.metTarget ? " ✓" : ""}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="summary-subhead">By category</h3>
            <ul className="summary-list">
              {byCategory.map((row) => (
                <li key={row.category}>
                  <span>{row.category}</span>
                  <span>{row.checkins}/{row.target} · {row.completionPercent}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="export-row">
        <p className="export-note">
          Export your habits and check-in logs. Demo records stay labelled
          “demo” in the file.
        </p>
        <div className="export-actions">
          <button type="button" className="ghost-btn"
            onClick={() => downloadExport("csv", { habits, goals })}
            aria-label="Download habits and check-in logs as CSV">
            Download CSV
          </button>
          <button type="button" className="ghost-btn"
            onClick={() => downloadExport("json", { habits, goals })}
            aria-label="Download habits, goals and check-in logs as JSON">
            Download JSON
          </button>
        </div>
      </div>
    </section>
  );
}
