# FitFlow Deployment

## Single-service Vercel (current production setup)

The whole app deploys as one Vercel project from the repository root:

- `vercel.json` installs root + client dependencies, builds the client
  (`client/dist`), rewrites `/api/*` to the serverless function in
  `api/index.js`, and falls back to `index.html` for client routes.
- `api/index.js` exports the same Express app as the local server; the
  client calls `/api` on the same origin in production builds.
- Optional env var: `MONGODB_URI` for persistent data. Without it the
  seeded in-memory demo store is used — demo data re-seeds on cold starts
  and changes may reset between invocations. This is demo mode, clearly
  labelled in the UI.

Verify after deploy: open `/api/health` on the deployment URL and load the
homepage; the main data view should populate from the API.


Recommended split: client on Vercel, API on Render/Railway (or any Node host), optional MongoDB Atlas for persistence. Nothing here has been deployed yet; these are the steps when Zain approves a deploy.

## 1. Database (optional)

- Create a free MongoDB Atlas cluster and database user.
- Copy the connection string for `MONGODB_URI`.
- Skip this to run the API in in-memory demo mode (data resets on restart; demo seed reloads).

## 2. API server (Render / Railway)

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:
  - `PORT` — provided by the host
  - `CLIENT_ORIGIN` — the deployed client origin, e.g. `https://fitflow.vercel.app`
  - `MONGODB_URI` — Atlas connection string, or leave unset for demo mode
- Verify: `GET https://<api-host>/api/health` returns `{ "status": "ok", ... }`.

## 3. Client (Vercel)

- Root directory: `client`
- Framework preset: Vite (build `npm run build`, output `dist`)
- Environment variable: `VITE_API_URL=https://<api-host>`
- Redeploy after setting the variable; Vite bakes it in at build time.

## Static-only demo option

The client build works without any API: if `/api/health` is unreachable it switches to local-persistence demo mode and labels itself in a banner. Deploying only the client is a valid zero-cost portfolio demo, with the caveat that data lives in each visitor's browser.

## Checklist

- [ ] `/api/health` returns ok on the deployed API
- [ ] `CLIENT_ORIGIN` matches the client origin exactly (no trailing slash)
- [ ] `VITE_API_URL` set before the client build
- [ ] Demo habits labelled as demo on first load
- [ ] Screenshots added to the README (dashboard, weekly chart, mobile)
