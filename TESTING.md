# Frontend tests

## Install

Use Node 22.23 or later (22.x, 24.x, or 26.x). From this repository:

```sh
npm ci
npx playwright install chromium firefox webkit
```

Playwright Test 1.65.2 drives Chromium, Firefox, WebKit, and a Pixel 7 mobile Chromium viewport. `@axe-core/playwright` checks WCAG A/AA rules, including contrast, names, labels, and ARIA relationships. No rules are disabled and no UI areas are excluded.

The stable Firefox browser bundled with this Playwright version has an [upstream crash involving native ARIA element reflections](https://github.com/microsoft/playwright/issues/44135). For Firefox only, the axe helper resolves these relationships through their ARIA attributes. It preserves the application's DOM and runs the same rules. A regression case verifies both detection of an unnamed control and Playwright's accessible-label queries. Remove this compatibility helper when upgrading to a stable browser containing the upstream fix.

## One-time database setup

Install the sibling backend's dependencies as described in its `TESTING.md`. The default expected sibling directory is `../dsiasia-impact-tracker-backend`; override with `E2E_BACKEND_DIR` if needed.

Create a dedicated local PostgreSQL database named `impact_tracker_ui_test`, copy `.env.e2e.example` to `.env.e2e.local`, and fill in the local database credentials. The database role must be able to create the Prisma schema. Tests refuse remote databases and names that do not end in `_test`. Never use the development database in this file.

This machine is configured for PostgreSQL at `127.0.0.1:55432`. Database server installation/startup is a prerequisite. Credentials stay in ignored files and are not part of the repository.

## Run

```sh
npm test                              # Hook and application regression tests
npm run test:e2e                       # All four browser projects
npm run test:e2e:headed                # All functional and accessibility cases in visible browsers
npm run test:e2e -- --project=chromium # One browser
npm run test:a11y                      # Accessibility suite on all browsers
npm run test:a11y -- --headed --project=webkit # Watch WebKit accessibility tests
npm run test:e2e:ui                    # Interactive Playwright runner
npm run test:report                    # Open the latest HTML report
npx tsc -p tsconfig.playwright.json    # Typecheck test setup and cases
npm run build                         # Typecheck app and build production assets
```

Playwright starts an isolated backend at `127.0.0.1:3102` and frontend at `127.0.0.1:5183`, runs Prisma schema setup against the test database, and stops both afterward. It refuses to reuse an unknown existing server. The running development services at ports 3000 and 5173 are separate. The test Vite server also uses its own dependency cache.

Run one Playwright command at a time in this repository. If port 3102 is already used by a test run, let it finish before starting another. Concurrent commands also share `test-results/` and can delete each other's temporary trace files. Keep `reuseExistingServer: false` so the runner cannot silently attach to an unrelated API.

Every test writes only uniquely prefixed `pw-ui-*` records. Cleanup uses the explicit validated test database URL and deletes only that test's records, including after failures. Some error and empty-state tests intercept the HTTP boundary deliberately; save, search, sorting, pagination, and spreadsheet integration use the real backend and PostgreSQL.

## Coverage

- Root redirect, empty overview, and navigation between existing screens.
- Required form fields, real saving and persistence, retained input and retry after errors.
- Search, quantity sorting, pagination, and recovery after a failed list request.
- Real Excel import, native spreadsheet date cells in Myanmar's time zone, rejection of empty workbooks, template download contents, and retrying the same file after a failed import.
- Bar/line/pie and grouping controls, quantity aggregation, separate years in date labels, and disclosure when summaries cover only the latest 1,000 records.
- Full-page accessibility scans on each route, a populated table, validation state, calendar dialog, and mobile navigation.
- Keyboard sorting, calendar Escape/focus restoration with both normal and slowed opening animations, skip link, hidden mobile navigation, modal menu focus containment and restoration, and narrow-screen overflow.

Failed tests retain screenshots, videos, traces, and error context. Accessibility cases attach complete axe JSON, including `incomplete` checks, to the HTML report. Reports and test output are ignored by Git.

Calendar accessibility scans wait for HeroUI's `data-entering` state to clear and the dialog's opacity to reach `1`. A visible dialog can still be mid-fade, which changes the measured contrast and caused an intermittent WebKit failure. The slowed-animation regression keeps the real fade and all contrast rules enabled; it verifies readiness without a fixed sleep.

Automated scans do not establish complete WCAG conformance. A manual screen-reader pass and broader user testing remain separate checks.

## Verified locally on 2026-12-04

- 84 Playwright cases passed in headed mode across the four browser projects, including 36 accessibility cases (32 application checks and four scanner regression checks), with no retries, failures, or skipped cases.
- Eight frontend unit/application tests passed; test TypeScript checks and the production build passed.
- The sibling backend's 75 API/configuration cases and TypeScript build passed.
- Both test databases contained zero records after cleanup, and the test servers stopped. The development API and frontend remained available on ports 3000 and 5173.
- Desktop (1440px) and phone (390px) screenshots of all three screens were inspected. Final local evidence is in the ignored `.local/design-audit/final-*.png` files.
