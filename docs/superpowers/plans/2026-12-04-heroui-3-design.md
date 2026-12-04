# HeroUI 3 migration and design repair implementation plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task by task.

**Goal:** Upgrade the UI foundation and repair the existing dashboard, records, and entry screens.
**Architecture:** Preserve React Router and API hooks, migrate to HeroUI 3 compound components, and share a responsive application shell. Derive all displayed totals from fetched records.
**Tech Stack:** HeroUI 3, React 19, Tailwind 4, Chart.js, Vitest and Testing Library.
**Spec:** `docs/superpowers/specs/2026-12-04-heroui-3-design.md`

## Global constraints

- Preserve all three routes, local API URL, and Excel column aliases.
- Do not rename the repositories or change remote repositories. The subsequent Playwright request extends scope to backend tests and validation repairs.
- User approved full migration and design repairs. Execute in this session on a dedicated branch in the existing local checkout so the live URL stays stable.

## Review focus

- Empty database and search with no results must explain the next action.
- Stale requests and recovered errors must not leave wrong search results visible.
- Invalid or unsuccessful form submissions must retain input and never claim success.
- Failed or empty imports must not display success or leave upload stuck.
- Large datasets must not silently present partial totals as complete.

### Task 1: Migration foundation and regression tests

Files: `package.json`, `package-lock.json`, `vite.config.ts`, `src/main.tsx`, `src/provider.tsx`, `src/styles/globals.css`, `index.html`, test configuration and setup.

- [x] Pin compatible stable UI dependencies, remove HeroUI 2 packages and Flowbite CDN, configure Tailwind 4.
- [x] Add hook/form tests; run before implementation and retain failing output.
- [x] Implement shared shell, accessible status components and page headers.

### Task 2: Repair data states and screens

Files: dashboard hooks, pages and components, shared styles, new form/import components as needed.

- [x] Correct request cancellation and error recovery, and verify tests.
- [x] Migrate chart controls, table and form to HeroUI 3; add summary, empty/error states and compact responsive layout.
- [x] Validate positive quantity and required date, keep values after failed save, preserve Excel imports and add downloadable template.
- [x] Run unit tests, production build and dependency checks.

### Task 3: Runtime review

- [x] Restart local frontend, inspect dashboard/records/form in the browser and save after screenshots.
- [x] Check saving/searching/import behavior against an isolated local API; clean up only test-created rows.
- [x] Review diff for regressions; final verification results and evidence limits are recorded in TESTING.md and the completion report.

### Follow-up: Playwright and accessibility

See frontend and backend `TESTING.md` for setup, commands, isolation, and coverage. The frontend suite targets Chromium, Firefox, WebKit, and mobile Chromium, including axe scans and keyboard behavior. The API suite uses HTTP requests and a separate disposable database. Test failures prompted fixes to contrast, calendar controls, modal navigation, spreadsheet dates, and backend request validation. The user subsequently requested headed execution of every browser case and authorized commits and pushes for both current branches; verify remote commit hashes after delivery.
