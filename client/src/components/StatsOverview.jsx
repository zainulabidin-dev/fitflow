export default function StatsOverview({ stats }) {
  const cards = [
    { label: "Checked in today", value: `${stats.checkedToday}/${stats.totalHabits}`, sub: `${stats.todayPercent}% of habits` },
    { label: "Best current streak", value: `${stats.bestCurrentStreak}`, sub: stats.bestCurrentStreak === 1 ? "day" : "days" },
    { label: "This week", value: `${stats.weeklyDone}/${stats.weeklyTarget}`, sub: `${stats.weeklyPercent}% of weekly target` },
    { label: "Total check-ins", value: `${stats.totalCheckins}`, sub: "all time" },
  ];
  return (
    <section aria-label="Stats overview" className="stats-grid">
      {cards.map((card, i) => (
        <article key={card.label} data-tilt className={`stat-card${i === 0 ? " stat-card--accent" : ""}`}>
          <p className="stat-label">{card.label}</p>
          <p className="stat-value">{card.value}</p>
          <p className="stat-sub">{card.sub}</p>
        </article>
      ))}
    </section>
  );
}
