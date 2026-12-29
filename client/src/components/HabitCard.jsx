import { colorHex, dayLabel, iconGlyph, lastNDays, todayKey } from "../lib/habits.js";

export default function HabitCard({ habit, onToggle, onEdit, onDelete }) {
  const week = lastNDays(7);
  const accent = colorHex(habit.color);
  return (
    <article className="habit-card" data-tilt style={{ "--accent": accent }}>
      <div className="habit-top">
        <span className="habit-icon" aria-hidden="true">{iconGlyph(habit.icon)}</span>
        <div className="habit-title">
          <h3>{habit.name}</h3>
          <p>{habit.category} · target {habit.targetPerWeek}× / week{habit.demo ? " · demo data" : ""}</p>
        </div>
        <div className="habit-actions">
          <button type="button" className="ghost-btn" onClick={() => onEdit(habit)} aria-label={`Edit ${habit.name}`}>Edit</button>
          <button type="button" className="ghost-btn ghost-btn--danger" onClick={() => onDelete(habit)} aria-label={`Delete ${habit.name}`}>Delete</button>
        </div>
      </div>

      <div className="habit-metrics">
        <span><strong>{habit.currentStreak}</strong> day streak</span>
        <span><strong>{habit.longestStreak}</strong> best</span>
        <span><strong>{habit.weekCount}/{habit.targetPerWeek}</strong> this week</span>
      </div>

      <div className="progress" role="progressbar" aria-valuenow={habit.weekProgress} aria-valuemin="0" aria-valuemax="100"
        aria-label={`${habit.name} weekly progress ${habit.weekProgress} percent`}>
        <span style={{ width: `${habit.weekProgress}%` }} />
      </div>

      <div className="week-dots" role="group" aria-label={`${habit.name} check-ins for the last 7 days`}>
        {week.map((date) => {
          const done = habit.checkins.includes(date);
          const isToday = date === todayKey();
          return (
            <button key={date} type="button" aria-pressed={done}
              aria-label={`${done ? "Remove" : "Add"} ${habit.name} check-in for ${isToday ? `today, ${date}` : `${dayLabel(date)} ${date}`}`}
              className={`dot${done ? " dot--done" : ""}${isToday ? " dot--today" : ""}`}
              onClick={() => onToggle(habit.id, date)}>
              {dayLabel(date).slice(0, 1)}
            </button>
          );
        })}
      </div>

      <button type="button" className={`checkin-btn${habit.checkedToday ? " checkin-btn--done" : ""}`}
        aria-pressed={habit.checkedToday} onClick={() => onToggle(habit.id, todayKey())}>
        {habit.checkedToday ? "✓ Checked in today — tap to undo" : "Check in for today"}
      </button>
    </article>
  );
}
