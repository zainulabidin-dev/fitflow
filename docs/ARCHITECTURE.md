# FitFlow Architecture

## Overview

FitFlow is a MERN-style habit tracker split into a React client and an Express API. Both sides use the same repository pattern so persistence is swappable without touching business logic or UI code.

## Server layers

- **Routes** (`server/src/routes/`) — thin Express routers. They parse the request, call the service, and return JSON. No business rules live here.
- **Service** (`server/src/services/fitflowService.js`) — all business logic: validation orchestration, check-in toggling, streak/weekly decoration, goal progress, stats aggregation, demo seeding.
- **Store** (`server/src/store/`) — repository interface with two implementations:
  - `MemoryStore` (default): zero-setup demo mode, resets on restart.
  - `MongoStore`: Mongoose models, enabled by `MONGODB_URI`.
  - `seed.js`: labelled demo habits/goals with dates generated relative to today.
- **Utils** (`server/src/utils/`) — pure date/streak functions, input validation, `weeklySummary.js` (trailing-7 vs previous-7 aggregation) and `exportData.js` (JSON/CSV builders with CSV escaping + spreadsheet-formula guard), unit-tested directly.
- **Middleware** — JSON 404s and a central error handler mapping `ValidationError` (400) and `NotFoundError` (404).

## Data model

Habit: `id, name, category, targetPerWeek (1-7), color, icon, demo, checkins (["YYYY-MM-DD"]), createdAt`.
Derived on read: `checkedToday, currentStreak, longestStreak, weekCount, weekProgress, totalCheckins`.

Goal: `id, title, targetCount, habitId (nullable), currentCount, demo, createdAt`.
Derived on read: `linkedHabitName, progressCount, progressPercent, complete`. Linked goals count the habit's check-ins; unlinked goals use the manual `currentCount`.

Check-ins are date keys in the user's local calendar day, never timestamps — a habit is done on a day or it is not. Future dates are rejected.

## Streak rules

- Current streak: consecutive checked days ending today; if today is not checked yet, count from yesterday so the streak does not appear broken in the morning.
- Longest streak: best consecutive run across all check-ins.
- Weekly progress: check-ins in the trailing 7 days divided by `targetPerWeek`, capped at 100%.

The client re-implements these pure functions in `client/src/lib/habits.js` (including `computeWeeklySummary`) and `client/src/lib/exportData.js` so local fallback mode computes identical numbers and exports; the server versions are the tested reference.

## Weekly summary and export

- `GET /api/stats/weekly?end=YYYY-MM-DD` — trailing 7 days ending on `end` (default today, future rejected) vs the previous 7: completion % (capped at 100 for display, raw counts kept), active days, average/day, best day, habits meeting target, previous-week change (`changePercent: null` when there is no baseline), per-day, per-category and per-habit breakdowns. The dashboard `WeeklySummary` panel renders the same shape computed client-side.
- `GET /api/export?format=json|csv` — attachment download. JSON: `{ app, exportVersion, exportedAt, demoDataIncluded, habits, goals, logs }` with logs flattened to one row per check-in. CSV: `date,habit_id,habit_name,category,target_per_week,demo,checked_in`, one row per check-in plus a dateless `checked_in=false` row for habits with no logs, so every habit appears. Demo records keep `demo: true` in both formats. Dashboard export buttons generate the same files client-side, so export also works in local demo mode.

## Client layers

- `lib/api.js` — remote repository plus `resolveRepository()`, which probes `/api/health` (4s timeout) and falls back to local persistence.
- `lib/localStore.js` — `localStorage` repository with the same async interface and the same demo seed.
- `hooks/useFitFlow.js` — resolves the repository once, owns habits/goals/stats state, exposes mutations.
- `views/DashboardView.jsx` — layout, search/filter/sort state, form orchestration.
- `components/` — presentational pieces: header, stats, SVG weekly chart (with screen-reader data table), weekly summary + export, habit cards/forms, goals, state views.

## Design

Cobalt (`#1d4ed8`), peach (`#ffc4a3` / `#ff9e7a`) and charcoal (`#1c1c21`) sport-editorial system: uppercase headlines, numbered panels, hard borders with offset shadows, system font stack (no webfont dependency). Accessible labels, `aria-pressed` toggles, progressbar roles, visible focus rings, reduced-motion support, responsive down to small phones.

## Known limits

- No accounts/auth — this is a single-user portfolio build; habits are not scoped per user.
- In-memory mode loses data on restart by design; use `MONGODB_URI` for persistence.
- No medical or health advice anywhere in the product copy.
