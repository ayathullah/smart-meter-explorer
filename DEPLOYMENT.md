# Stage 8: Local installation and GitHub Pages deployment

**Status: deployment configuration prepared; deployment and production build NOT verified.** Stage 7 validation gates remain open. Do not publish until the build and tests pass.

## 1. Local development

1. Install Node.js 22 or later, including npm.
2. Extract the source ZIP and open a terminal in the `smart-meter-explorer` directory.
3. Run `npm install` to install dependencies and generate `package-lock.json`.
4. Run `npm test`. Fix any failures before proceeding.
5. Run `npm run build`. Fix TypeScript and bundling errors before proceeding.
6. Run `npm run dev` and open the localhost URL Vite prints (typically `http://localhost:5173`).
7. In Data Manager, import your DCC CSV and inspect the validation warnings. Check the reference totals in `STAGE7_VALIDATION.md`.
8. For a production preview, run `npm run preview` after building.

The package does not include `node_modules` or a generated lockfile because dependency installation was unavailable during preparation. **A lockfile is required for the GitHub Actions `npm ci` step.** Commit it after successfully running `npm install` locally.

## 2. Publish to GitHub Pages

1. Create a GitHub repository, ideally named `smart-meter-explorer`.
2. Upload only source files and configuration, including the newly generated `package-lock.json`. Do **not** upload the original DCC CSV or exported backups.
3. Set the default branch to `main`.
4. In repository Settings → Pages, choose **GitHub Actions** as the build and deployment source.
5. Push to `main` or manually trigger the **Deploy to GitHub Pages** workflow in Actions.
6. The workflow runs `npm ci`, `npm test`, `npm run build` and publishes `dist/` only if these steps succeed.
7. The workflow sets `VITE_BASE_PATH` to `/<repository-name>/`, so assets resolve for a project Pages site. Local builds use `/`.
8. Visit the Pages URL shown in the workflow's deployment job and verify navigation, imports, chart interactions and exports.

The workflow does not create the repository or enable Pages settings for you.

## 3. Data privacy

- The site is static. CSVs are parsed in the browser and readings are stored in the browser's IndexedDB, not in the GitHub repository.
- GitHub Pages hosting may still be publicly accessible, depending on repository and plan settings. Do not assume the dashboard application itself is private.
- Data is isolated per browser profile/device. Browser storage can be cleared by the user or browser; keep encrypted/offline backups if data is important.
- JSON backups contain raw consumption records and device identifiers. Treat them as sensitive personal data; do not commit them to GitHub.
- Avoid adding third-party analytics, telemetry, remote API calls or automatic data sync without an explicit privacy review.
- Current Stage 2 backup/restore does **not** include Stage 5 EDF challenges and observations, which are stored in a separate IndexedDB database. This is a known feature gap.

## 4. Acceptance checklist before release

- [ ] `npm install` completes and `package-lock.json` is generated.
- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] Real CSV import reproduces Stage 7 source counts and totals.
- [ ] Duplicate and conflicting import cases pass in-browser.
- [ ] DST-ambiguous readings are quarantined and displayed clearly.
- [ ] Challenge calculations match independent reference scenarios.
- [ ] IndexedDB persists after page reload.
- [ ] CSV and PNG export and print functions work in target browsers.
- [ ] GitHub Pages workflow passes and deployed navigation works.
- [ ] No DCC CSV, backups or personal consumption data are committed.

**Do not describe the application as production-ready until these checks pass.**
