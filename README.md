# CarSpend — Car Expense Tracker

A private, offline-first web app for tracking every cost of your car: fuel,
service, repairs, insurance, registration, tires, tolls, and parking.

All data is stored locally in your browser (IndexedDB). There is no account, no
server, and no tracking.

## Features

- **Dashboard** — this month, year-to-date, average per month, distance tracked,
  monthly spend bars, category donut, and a fuel-price trend.
- **Expenses** — add, edit, delete, search, and filter by category or month.
  Fuel entries capture liters, price per liter, and a full-tank flag, and the
  total is computed automatically.
- **Monthly reports** — per-category breakdown with share bars and a comparison
  against the previous month.
- **CSV export** — per month or all-time, ready for spreadsheets.
- **Backup / restore** — full JSON backup and restore.
- **Dark mode by default**, with a light theme toggle.
- **Installable PWA** with offline support (production builds only).

## Tech

React 19 · TypeScript · Vite · Tailwind CSS v4 · IndexedDB (`idb`) · Recharts ·
date-fns · react-router.

## Getting started

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
npm run preview  # preview the production build
npm run lint     # oxlint
```

Open the printed local URL. On a first run, use **Load demo data** to explore, or
add your first expense.

## Data & backup (important)

Because the app is client-only, your data lives in **this browser on this
device**. It is not synced across devices, and clearing site data or using a
different browser will hide it. Use **Settings → Backup & export** to keep a JSON
backup you can restore anywhere.

## Deploy (free)

The build output is a static site in `dist/`. SPA fallback configs are included
for Netlify and Vercel.

- **Netlify / Cloudflare Pages** — build command `npm run build`, publish
  directory `dist`. (`public/_redirects` handles client-side routes.)
- **Vercel** — import the repo; Vite is detected. (`vercel.json` handles routes.)
- **GitHub Pages** — publish `dist/`. For a project page under a subpath, build
  with `npm run build -- --base=/<repo-name>/`.

## Project structure

```
src/
  components/      Layout, UI primitives, icons, expense form
  data/            DataProvider (IndexedDB state) + sample data
  db/              IndexedDB schema and repository
  features/        dashboard | expenses | reports | settings pages
  lib/             money, dates, CSV/backup, analytics
  types.ts         Domain types and category metadata
```

## Roadmap (phase 2)

- Service reminders (oil change, insurance renewal, inspection)
- Monthly budgets with progress
- Fuel economy (L/100 km) and cost per km
- CSV import
