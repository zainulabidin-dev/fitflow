// Client-side export builders mirroring server/src/utils/exportData.js, so
// downloads work identically in API mode and local demo mode. Demo records
// keep `demo: true` in every format.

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

function csvCell(value) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function buildCsvExport(habits) {
  const lines = ["date,habit_id,habit_name,category,target_per_week,demo,checked_in"];
  for (const row of buildLogRows(habits)) {
    lines.push([
      row.date, row.habitId, row.habitName, row.category,
      row.targetPerWeek, row.demo, row.checkedIn,
    ].map(csvCell).join(","));
  }
  return `${lines.join("\r\n")}\r\n`;
}

/** Trigger a browser download of the current habits/goals/logs. */
export function downloadExport(format, { habits, goals }) {
  const isCsv = format === "csv";
  const content = isCsv
    ? buildCsvExport(habits)
    : JSON.stringify(buildJsonExport({ habits, goals }), null, 2);
  const blob = new Blob([content], {
    type: isCsv ? "text/csv;charset=utf-8" : "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `fitflow-export-${new Date().toISOString().slice(0, 10)}.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
