# HeroUI 3 migration and design repair

The user selected the full HeroUI 3 migration and requested that the existing design be reviewed and fixed. Preserve the three routes and the API contract, including manual entry and Excel import. Repository naming and deployment remain separate from the UI repair; commit and push delivery follows the user's subsequent instruction.

## Audit evidence

Inspected current desktop screenshots in `.local/design-audit/`: `01-dashboard.png`, `02-record-list.jpg`, and `03-create-record.jpg`.

1. Dashboard: oversized saturated navigation, no active location, instruction paragraph before useful information, unbounded chart with excessive whitespace, no summary or empty state.
2. Records: wrong page heading, placeholder-only search, blank empty table, weak sorting affordance.
3. Create record: file upload pushes the primary form down, long introductory copy promises an unavailable template, inconsistent widths and spacing, date not marked required, generic submit copy.

Screenshots establish visual issues; keyboard and responsive behavior require runtime checks. Existing inputs have labels and navigation uses understandable names.

## Approaches

- Compatible HeroUI 2 updates: smallest dependency change but preserves the old component architecture. User selected the alternative below.
- Full HeroUI 3 with React 19 and Tailwind 4: migrate composition and styling, remove the old provider/plugin and competing Flowbite CDN. Selected by the user.
- Changing component libraries entirely is unnecessary for the requested repair.

## Design

Keep the blue identity with a restrained dark sidebar, clearly highlighted navigation, white panels, consistent headings and 14-16px body type. Use a responsive shared shell. Dashboard shows actual record/quantity/township totals and a bounded chart plus recent records. Never invent growth, beneficiaries, delivery status, or demo metrics. Explain any incomplete aggregate caused by API pagination. Records retain server search/sorting/pagination, use accessible labels and empty/error states. Manual entry leads the create page with Excel import alongside it, including an actual template download. Preserve input on errors; required date and positive integral quantity prevent invalid requests. Success offers explicit next actions.

## Validation

Baseline `npm run build` passes. Add meaningful tests for async search recovery, form serialization/validation, and Excel import outcomes. Run the complete new suite and production build, verify package peers, inspect all three pages in the native browser, and check a narrow viewport when supported. Preserve development data and use isolated test services. Deliver on `feat/heroui-3-dashboard` after the requested checks.

## Follow-up requirements

The user subsequently requested Playwright installation and test cases in both repositories, including accessibility. Add browser tests on separate ports and a dedicated test database, axe WCAG A/AA scans, keyboard/focus/mobile checks, and backend API tests. This authorizes the backend testing branch and minimal fixes for validation defects the tests reveal. Preserve the development database and services.

## Review outcome

All three screens now use HeroUI 3.2.8 with React 19 and Tailwind 4. The sidebar is narrower and indicates the current page; mobile navigation is a modal with contained focus and Escape dismissal. The overview shows actual totals, a bounded chart, recent records, and explicit empty/error/partial-summary states. Records have a labelled search, keyboard sorting, and pagination. Manual entry leads the form screen; spreadsheet import sits alongside it with a real template download and retry feedback.

Accessibility regression tests revealed and prompted repairs to muted/error/hover contrast, calendar header contrast and navigation target sizes, closed-menu keyboard exposure, and modal focus handling. Final application axe scans detected no violations for the selected WCAG A/AA tags across Chromium, Firefox, WebKit, and mobile Chromium. Automated scans are supplemented by keyboard and responsive checks; manual screen-reader evaluation has not been performed.

The final headed run passed 84 browser cases with no failures, retries, or skips, alongside eight unit/application cases and the sibling backend's 75 API/configuration cases. Both production TypeScript/build checks passed. Final screenshots were visually inspected at 1440px and 390px. Development data was preserved and both test databases were empty after cleanup. Setup, commands, the Firefox compatibility detail, and evidence limits are documented in `TESTING.md`.
