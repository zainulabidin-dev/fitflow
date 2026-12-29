# FitFlow

**Habits that move with you.**

FitFlow is a fitness habit tracker built by Zain Ul Abidin with React, Node.js, Express and MongoDB (optional). Create habits with a category, weekly target, colour and icon; check in each day; watch streaks, weekly progress and goals build up. It tracks the habits you choose to log — it does not give medical or health advice and makes no health claims.

<!-- Screenshots: add after production deploy (dashboard, weekly chart, mobile view). -->

## Features

- **Habits CRUD** — name, category (Movement, Strength, Mobility, Mindfulness, Hydration, Sleep routine, Other), target frequency (1–7× per week), colour and icon choice
- **Daily check-in** — one-tap toggle for today, plus clickable dots for the last 7 days to fix a missed log
- **Streaks** — current streak (survives an unchecked today), longest streak, weekly progress against target
- **Weekly chart** — hand-built SVG bar chart of check-ins per day over the trailing 7 days
- **Goals with progress** — link a goal to a habit so check-ins count automatically, or use a manual counter
- **Stats overview** — checked in today, best current streak, weekly completion, total check-ins
- **Weekly summary** — trailing-7-day completion, active days, best day, habits on target, change vs the previous 7 days, and per-habit / per-category breakdowns
- **CSV / JSON export** — download habits, goals and check-in logs from the dashboard (works in API and local demo mode) or via `GET /api/export`; demo records stay labelled `demo` in the file
- **Search, filter, sort** — by name, category, streak, or not-yet-checked
- **Demo seed data** — four sample habits and two goals, clearly labelled "demo", generated relative to today so streaks and the chart are alive on first run
- **API-ready with local fallback** — the client probes the Express API at startup; if it is unreachable, the same UI runs on `localStorage` persistence and says so in a banner
- **Responsive, accessible UI** — "Kinetic Lab" dark ink-navy/volt-lime/cyan glass design with CSS 3D tilt cards, pointer spotlight, hero parallax and micro-interactions (all disabled under `prefers-reduced-motion`), skip link, labelled controls, `aria-pressed` check-ins, progressbar roles, screen-reader chart data table, live search-result count, form errors linked with `aria-describedby`, loading/empty/error states
- **SEO / social metadata** — description, Open Graph + Twitter cards, JSON-LD `WebApplication`, favicon, web manifest and `robots.txt` (add absolute `og:url`/`og:image` + canonical once the production origin is fixed)
- **Runs anywhere** — in-memory store for zero-setup demos; set `MONGODB_URI` to persist habits and goals in MongoDB through the same repository interface

## Stack

| Layer | Tech |
| --- | --- |
| Client | React 18, Vite, hand-written CSS design system, SVG chart |
| Server | Node.js, Express, Mongoose (optional persistence) |
| Tests | Node built-in test runner (`node:test`) — streak logic, service, HTTP API |

## Architecture

```
fitflow/
├── client/                  # React + Vite frontend
│   └── src/
│       ├── components/      # Header, StatsOverview, WeeklyChart, WeeklySummary (+ export), HabitCard, HabitForm, GoalSection, SearchFilter, StateViews
│       ├── views/           # DashboardView (layout + filtering/sorting)
│       ├── hooks/           # useFitFlow — repository resolution + all app state
│       ├── lib/             # api.js (remote repo + fallback), localStore.js, habits.js (streak/stat/weekly logic), exportData.js (CSV/JSON builders)
│       └── styles/          # Kinetic Lab design system CSS
├── server/                  # Node + Express backend
│   ├── src/
│   │   ├── config/          # environment config
│   │   ├── routes/          # REST: /api/health, /api/habits, /api/goals, /api/stats
│   │   ├── services/        # FitFlowService business logic (transport-agnostic)
│   │   ├── store/           # repository layer: memoryStore + mongoStore + demo seed
│   │   ├── middleware/      # 404 + error handling
│   │   └── utils/           # date/streak logic, validation, weeklySummary.js, exportData.js
│   └── tests/               # streak, service, API, security, export/weekly tests
└── docs/                    # architecture and deployment notes
```

The server separates transport (REST routes), business logic (`FitFlowService`) and persistence (repository interface with in-memory and MongoDB implementations), so storage can change without touching habit logic. The client mirrors this with a repository interface: remote API when reachable, local persistence otherwise. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service health check |
| GET | `/api/habits?search=&category=` | List habits (with streaks and weekly progress) |
| POST | `/api/habits` | Create a habit |
| GET | `/api/habits/:id` | Get one habit |
| PATCH | `/api/habits/:id` | Update a habit |
| DELETE | `/api/habits/:id` | Delete a habit |
| POST | `/api/habits/:id/checkins` | Toggle a check-in (`{ "date": "YYYY-MM-DD" }`, defaults to today) |
| GET | `/api/goals` | List goals with progress |
| POST | `/api/goals` | Create a goal (optionally linked to a habit) |
| PATCH | `/api/goals/:id` | Update a goal |
| POST | `/api/goals/:id/progress` | Adjust a manual goal (`{ "delta": 1 }`) |
| DELETE | `/api/goals/:id` | Delete a goal |
| GET | `/api/stats` | Overview stats + trailing 7-day series |
| GET | `/api/stats/weekly?end=YYYY-MM-DD` | Weekly summary: trailing 7 days vs previous 7, best day, per-habit/category breakdown (`end` optional, defaults to today, future dates rejected) |
| GET | `/api/export?format=json\|csv` | Download habits, goals and check-in logs as an attachment (JSON includes flattened `logs`; CSV is one row per check-in, plus a dateless row for habits with no logs) |

## Local setup

Requirements: Node.js 20+.

```bash
# 1. Install everything
npm run install:all

# 2. Terminal A — start the server (http://localhost:4100)
npm run dev:server

# 3. Terminal B — start the client (http://localhost:5173)
npm run dev:client
```

Open http://localhost:5173. The dashboard loads with labelled demo habits; check in, add your own habit, or set a goal. If you open the client without the server running, it falls back to local demo mode saved in your browser.

Optional environment files: copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env` to change ports/origins or enable MongoDB persistence.

## Environment variables

Server (`server/.env`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4100` | HTTP API port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `MONGODB_URI` | _(empty)_ | Set to persist habits/goals in MongoDB; empty = in-memory demo mode |

Client (`client/.env`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:4100` | Deployed API URL in production |

## Tests and build

```bash
npm test        # server streak + service + API tests
npm run check   # server syntax checks
npm run build   # production client build
```

## Deployment

Deployed as a single Vercel service: the React client build is served statically and the Express API runs as a serverless function (`api/index.js`) on the same origin, so the browser calls `/api` directly. Without `MONGODB_URI` it runs in seeded demo mode — demo data re-seeds on cold starts and changes may reset between invocations; set `MONGODB_URI` in Vercel project settings to persist. A split client/server deployment is also documented in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Author

Built by **Zain Ul Abidin** — Full-Stack / MERN Stack Developer.

https://zain-studio-omega.vercel.app

## Screenshots

Desktop and mobile screenshots and a demo video are showcased with this project on the portfolio: https://zain-studio-omega.vercel.app/projects

