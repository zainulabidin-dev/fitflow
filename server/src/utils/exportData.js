// Pure export builders for habits + check-in logs. Demo records keep their
// `demo: true` flag in every format so sample data is never passed off as
// real user activity.

/** Flat log rows: one per check-in, plus one dateless row per habit with no
 * check-ins so every habit appears in a CSV export. */
export function buildLogRows(habits) {
  const rows = [];
  for (const habit of habits) {
    const checkins = [...new Set(habit.checkins || [])].sort();
    if (checkins.length === 0) {
      rows.push({
        date: "", habitId: habit.id, habitName: habit.name, category: habit.category,
        targetPerWeek: habit.targetPerWeek, demo: Boolean(habit.demo), checkedIn: false,
      });
    }
    for (const date of checkins) {
      rows.push({
        date, habitId: habit.id, habitName: habit.name, category: habit.category,
        targetPerWeek: habit.targetPerWeek, demo: Boolean(habit.demo), checkedIn: true,
      });
    }
  }
  return rows.sort((a, b) =>
    a.date.localeCompare(b.date) || a.habitName.localeCompare(b.habitName));
}

export function buildJsonExport({ habits, goals, exportedAt = new Date().toISOString() }) {
  return {
    app: "FitFlow",
    exportVersion: 1,
    exportedAt,
    demoDataIncluded: habits.some((h) => h.demo) || goals.some((g) => g.demo),
    note: "Records with demo:true are labelled sample data, not real user activity.",
    habits,
    goals,
    logs: buildLogRows(habits),
  };
}

// Neutralise spreadsheet formula injection, then RFC-4180-style quoting.
function csvCell(value) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export const CSV_HEADER = ["date", "habit_id", "habit_name", "category", "target_per_week", "demo", "checked_in"];

export function buildCsvExport(habits) {
  const lines = [CSV_HEADER.join(",")];
  for (const row of buildLogRows(habits)) {
    lines.push([
      row.date, row.habitId, row.habitName, row.category,
      row.targetPerWeek, row.demo, row.checkedIn,
    ].map(csvCell).join(","));
  }
  return `${lines.join("\r\n")}\r\n`;
}
