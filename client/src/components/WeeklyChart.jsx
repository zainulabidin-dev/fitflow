import { dayLabel } from "../lib/habits.js";

/** SVG bar chart of check-ins per day over the trailing 7 days. */
export default function WeeklyChart({ week, totalHabits }) {
  const max = Math.max(1, totalHabits, ...week.map((d) => d.count));
  const width = 560;
  const height = 180;
  const barWidth = 44;
  const gap = (width - barWidth * week.length) / (week.length + 1);
  return (
    <section className="panel chart-panel" aria-labelledby="weekly-chart-heading">
      <div className="panel-head">
        <h2 id="weekly-chart-heading"><span className="panel-index">01</span> The week so far</h2>
        <p>Check-ins per day, last 7 days</p>
      </div>
      <svg viewBox={`0 0 ${width} ${height + 34}`} role="img"
        aria-label={`Bar chart: ${week.map((d) => `${dayLabel(d.date)} ${d.count} check-ins`).join(", ")}`}
        className="weekly-chart">
        {week.map((day, i) => {
          const h = Math.round((day.count / max) * height);
          const x = gap + i * (barWidth + gap);
          const isToday = i === week.length - 1;
          return (
            <g key={day.date}>
              <rect x={x} y={height - h} width={barWidth} height={Math.max(h, 3)} rx="4"
                className={isToday ? "bar bar--today" : "bar"} />
              <text x={x + barWidth / 2} y={height - h - 8} textAnchor="middle" className="bar-value">{day.count}</text>
              <text x={x + barWidth / 2} y={height + 22} textAnchor="middle" className="bar-label">
                {isToday ? "Today" : dayLabel(day.date)}
              </text>
            </g>
          );
        })}
      </svg>
      <table className="sr-only">
        <caption>Check-ins per day, last 7 days</caption>
        <thead><tr><th scope="col">Day</th><th scope="col">Date</th><th scope="col">Check-ins</th></tr></thead>
        <tbody>
          {week.map((day) => (
            <tr key={day.date}><th scope="row">{dayLabel(day.date)}</th><td>{day.date}</td><td>{day.count}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
