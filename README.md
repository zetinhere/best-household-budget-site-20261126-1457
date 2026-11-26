# best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zetinhere/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zetinhere/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Nest Egg** is a household budget planner for the Rivera family — two incomes, two kids, one dog, and $5,850 a month to give a job to. It runs entirely offline in a browser, on a desktop and on a phone, from plain static files: no build step, no libraries, no network requests, nothing leaves the browser.

## What it does

- **Dashboard** — the month at a glance: income, spent, saved, and the savings rate, plus a donut chart of spending by category, budget-vs-actual bars, upcoming bills, and recent transactions.
- **Planner** — monthly income, a slider for every category budget, a 50/30/20 rule preset, and a live "left to allocate" meter.
- **Expenses** — add, filter, and delete transactions; category totals update everywhere at once.
- **Goals** — four savings goals with progress bars (emergency fund, family vacation, new fridge, kids' college fund); contribute or withdraw, or add a goal of your own.
- **Bills** — nine recurring bills with due days, paid / due / overdue states, and a mark-paid toggle.
- **Insights** — six months of income-vs-spending bars, the numbers that matter, and three specific, actionable tips written from the family's own figures.

Every figure is real and consistent: 42 example transactions add up to the totals on every page, and the trend chart's November bar matches the month's actual spending. Changes save to localStorage (with an in-memory fallback where storage is blocked) and the example household resets from the footer.

## Run it

```sh
python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080 — no build step, no install.

## Layout

- `app/index.html` — shell, navigation, mount point
- `app/style.css` — deep teal, warm cream, amber; responsive down to a phone
- `app/main.js` — hash router (`#/`, `#/planner`, `#/expenses`, `#/goals`, `#/bills`, `#/insights`)
- `app/data.js` — the Rivera family's example household data (November 2026)
- `app/store.js` — state, localStorage persistence, and all the CRUD
- `app/format.js` — money and date formatting
- `app/charts.js` — canvas donut and grouped bar charts
- `app/views.js` — the six page renderers
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-frontend.ts` — the kit's copy, unchanged
- `screenshots/` — four real renders of the site (dashboard, planner, goals, phone)

## Verify it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Run it twice — the two outputs are byte-identical.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
