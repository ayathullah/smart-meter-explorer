# Smart Meter Explorer — Stage 6

A local-first React/TypeScript application for importing UK DCC electricity half-hourly CSV exports. This is the **Stage 6 advanced-analysis source deliverable**, not the completed eight-stage application.

## Run locally

Requires Node.js 22+ and npm.

```bash
npm install
npm test
npm run dev
```

Open the localhost URL printed by Vite (normally http://localhost:5173). Use **Choose CSV files** or drag CSV files into Data Manager. Importing does not transmit files to a server.

Production build: `npm run build`. Preview: `npm run preview`.

## Confirmed DCC convention

- Required CSV columns: `Device Id`, `Timestamp`, `Value`; an empty fourth column is accepted.
- `Timestamp` format: `YYYY-MM-DD HH:mm` in UK local wall time.
- Timestamp denotes the **end** of the preceding half-hour interval.
- `Value` is interval consumption in kWh, not a cumulative meter register.
- EDF 16:00–19:00 peak classification includes DCC interval-end labels **16:30, 17:00, 17:30, 18:00, 18:30 and 19:00** on winter weekdays.
- For a cut-off T, include intervals with end <= T and > challenge start; this implements [start,T) by coverage.
- UK local day and weekday are classified using the interval **start** instant.

## Import and reconciliation policy

- Each import keeps its raw CSV and individual source rows, including invalid rows.
- Valid records are keyed by `(Device Id, interval-end UTC instant)`.
- Exact matching overlap is counted once, while all source references remain preserved.
- Differing values for the same interval are reported as conflicts and **excluded** from authoritative totals until a later resolution feature is implemented.
- Empty, negative, malformed or otherwise invalid values are quarantined; missing readings are never replaced with zero.
- DST-ambiguous UK local times (for example 2026-10-25 01:00 and 01:30) are quarantined because this CSV lacks UTC offsets; nonexistent spring times are also quarantined. These need source-specific resolution before authoritative accounting.
- Missing half-hours are detected by gaps in the UTC sequence of valid unambiguous timestamp positions. DST ambiguity may cause adjacent gap warnings.
- Totals of incomplete days are observed-only and must not be mistaken for complete daily consumption.
- Removing an import removes its source rows, and other imports remain intact.
- IndexedDB holds data in the current browser profile. A JSON backup includes raw imports and parsed source rows. Restore replaces the current dataset.

## Stage 4 scope

Implemented: dashboard KPI cards, date presets and custom dates, weekday/weekend and individual-day filters, time-of-day filters, peak/off-peak filters, line/area and bar consumption chart with five groupings, daily chart, hourly profile, peak split and data-quality warning; plus multiple-file upload, drag/drop, import validation, local IndexedDB persistence, import deletion, clear, backup/restore, overlap reconciliation, conflict and gap detection, daily aggregation preview, filtering and challenge calculation functions, automated unit tests.

Not yet implemented: comprehensive heatmaps, zoom/pan and full drill-down, manual conflict resolution, configurable timezone ambiguity resolution UI, saved challenges, EDF observations, comparison analytics, comprehensive exports, responsive chart drill-down. These belong to later stages.

## GitHub Pages (later deployment)

Workflow is included under `.github/workflows/deploy.yml`. For a repository named `smart-meter-explorer`, push to `main`, then configure **Settings → Pages → Source: GitHub Actions**. The workflow builds with `GITHUB_PAGES=true`, which sets Vite's base to `/smart-meter-explorer/`. If using a different repository name, update `vite.config.ts` accordingly. **Do not commit consumption CSVs, JSON backups, or the IndexedDB database to a public repository.**

## Stage 3 testing note

The source was prepared in an environment where npm dependency installation timed out. The project has not been successfully built or browser-tested here. Run `npm install`, `npm test` and `npm run build` locally before relying on it.

## Stage 4: Explore

Select **Explore** in the sidebar after importing a CSV. The new view offers:

- Interactive monthly → daily → hourly → half-hourly → original CSV source-row drill-down, with breadcrumbs.
- Zoom/scroll selection on bar charts using the Recharts Brush.
- Date-filtered hourly or half-hourly consumption heatmap, with click-through to source readings.
- Calendar-style daily consumption heatmap, with clickable dates.
- Explicitly blank missing intervals rather than zero-filled readings.

**Limitations:** Full panning, a cross-chart linked filter system, and polished BST duplicate-hour display remain pending. The current heatmap combines repeated wall-clock slots where a clock-change ambiguity exists, but the importer quarantines ambiguous DCC source timestamps. Stage 4 has not been browser-tested because package installation was unavailable in this environment.

## Stage 5: EDF Weekend Saver

Select **EDF Weekend Saver**. Create and save challenges with UK-local dates, configurable peak window and target. Saved challenges and EDF observations persist in a separate local IndexedDB database. View cumulative weekday-only peak percentage, daily weekday peak/off-peak, choose half-hour cutoffs, and compare recorded EDF observations with historical matching cutoffs based on rounding precision. The engine includes synthetic unit tests for daily percentages and cut-off matching.

**Accuracy limitations:** The original DCC import has unresolved DST ambiguity and missing intervals. Incomplete periods are warned about, not estimated. The challenge UI currently fixes included days to Monday–Friday; configurable weekday rules, backup integration for saved challenges and observations, and production validation remain outstanding. The UI accepts a UK-local half-hour cut-off, rejecting ambiguous autumn clock-change times.

## Stage 6: Advanced Analysis and exports

Open **Advanced Analysis** from the sidebar. Apply date, weekday, time-window, peak/off-peak and half-hour consumption thresholds; group by interval, hour, day, week or month. Compare two independent date ranges. Inspect consumption histogram, 48-slot average baseline, highest-consuming readings, and robust median/MAD spike flags. Export the current custom cut as CSV, aggregated values as CSV, the primary chart as PNG, or print the current page.

**Limitations:** Print uses browser print rather than a dedicated report template. PNG export relies on SVG rasterisation and must be checked in the target browser. EDF challenge CSV export and unified backup of challenge settings are not yet connected. Data completeness must be reviewed before drawing conclusions from period comparisons. Production build and browser tests remain pending due to unavailable npm packages in this environment.
