# Stage 7 validation report — 4 December 2026

## Status: PARTIALLY VALIDATED, NOT RELEASE-READY

The original DCC CSV was independently parsed using Python's `csv`, `datetime` and `zoneinfo` modules. This is a separate implementation from the TypeScript engine, providing reference figures for subsequent end-to-end tests.

### Source audit

- File: `20260904-20261204230901.csv`
- Original data rows: **4,282**.
- Raw values total: **619.323 kWh**.
- Valid, uniquely resolvable UK-local timestamps: **4,280**.
- Ambiguous autumn BST/GMT timestamps quarantined: **2**, namely `2026-10-25 01:00` (2.113 kWh) and `2026-10-25 01:30` (2.076 kWh).
- Authoritative observed total excluding these unresolved records: **615.134 kWh**.
- Main data gap: **128** missing half-hours between UTC interval ends 2026-10-01 00:00 and 2026-10-03 16:30.
- A further **4** apparent UTC interval-end positions in the autumn clock-change period are not resolvable due to the ambiguous source timestamps. Do not interpret these as four confirmed lost meter measurements.

### Independent reference calculations (DCC interval-end, weekdays only, peak 16:00–19:00)

These are *reference scenarios*, not an assertion of EDF's actual challenge dates:

| Challenge start (UK local) | Exclusive challenge end (UK local) | Weekday total kWh | Weekday peak kWh | Peak % |
|---|---|---:|---:|---:|
| 20 Nov 2026 00:00 | 3 Dec 2026 00:00 | 61.407 | 3.592 | 5.849496% |
| 20 Nov 2026 00:00 | 4 Dec 2026 00:00 | 75.358 | 3.877 | 5.144776% |

Both scenarios are within the post-BST period, so no ambiguous autumn timestamps affect their calculations. Results exclude weekend consumption from numerator and denominator. The actual EDF scheme's challenge dates must be confirmed before comparing these numbers with EDF.

### Static review and corrections

- Checked DCC interval-end mapping and 16:30 through 19:00 peak labels.
- Corrected same-start/end time-window filtering to represent all hours rather than a zero-width window in Stage 6 custom cuts.
- Corrected interval drill-down to display UK-local start time rather than a UTC-only label.
- Checked that raw imports, quarantined rows, conflicts and gaps are represented separately.

### Blockers

- npm dependency installation timed out against the configured registry. An offline attempt also failed because required packages were absent from the cache.
- `tsc --noEmit` could not complete because React type definitions, Recharts and other dependencies were unavailable. The resulting diagnostic output is dominated by missing-module/JSX errors, and is **not** proof that the application compiles.
- Vitest tests have **not** run successfully.
- Vite production build and browser tests have **not** run successfully.
- CSV import via browser, IndexedDB persistence, chart click-through, PNG exports and printed reports remain unverified.
- The app is **not yet suitable for production deployment**.

### Required acceptance gates

1. On a machine with access to npm, run `npm install`, `npm test`, `npm run build` and resolve all errors.
2. Import the original CSV and verify 4,282 source rows, 2 ambiguous rows, 4,280 accepted readings and 615.134 kWh observed total.
3. Check the two reference EDF challenge scenarios above, with weekday-only denominator.
4. Import the same CSV twice and verify identical overlaps do not double-count.
5. Introduce a conflicting reading and verify it is excluded and visibly reported.
6. Test deletion, backup/restore, DST transitions, filters, heatmaps, charts, PNG/CSV exports and printing in a browser.
7. Verify the GitHub Pages build base path and hosting privacy before deployment.
