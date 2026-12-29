# Changelog

## QA responsive fix — 2026-12-29

- Fixed horizontal overflow from decorative masthead orbs (436px layout at 320px viewport, scrollW 836 at 768px): `overflow-x: clip` on html/body, grid children `min-width: 0`. Verified by live CSS injection at 320/768px; local fix pending push/deploy.

## 2026-12-29 (Export + weekly summary)
- CSV/JSON export of habits, goals and check-in logs: `GET /api/export?format=json|csv` attachment download plus dashboard Download CSV/JSON buttons that also work in local demo mode. Demo records stay labelled `demo` in exports; CSV escaping and spreadsheet-formula guard included.
- Weekly summary stats API/UI: `GET /api/stats/weekly` (trailing 7 days vs previous 7, best day, active days, per-habit/category breakdowns) and a Weekly summary dashboard panel.
- SEO/OG: Open Graph + Twitter cards, JSON-LD, favicon, OG image, web manifest, robots.txt, theme-color (absolute og:url/canonical pending production origin).
- Accessibility: skip link, aria-labelledby panels, screen-reader chart table, live search-result count, form errors linked via aria-describedby/aria-invalid, focus-visible for links/inputs.
- Tests: export/weekly service + HTTP tests (19 -> 24). CI: concurrency cancel + job timeout. Not pushed/deployed in this change.

## 2026-12-29
- Security upgrade (Universal Master Instructions audit): API security headers, x-powered-by disabled, write-endpoint rate limiting (429), middleware tests.

## 2026-12-29 (Infra)
- Added MIT `LICENSE` and GitHub Actions CI (`.github/workflows/ci.yml`: install, test, check/build as applicable). Not pushed/deployed in this change.

## 2026-12-29 — Premium UI redesign

- Kinetic Lab premium redesign: dark ink-navy/volt/cyan identity, 3D tilt + spotlight cards, hero parallax, ticker, micro-interactions, reduced-motion + responsive preserved.
