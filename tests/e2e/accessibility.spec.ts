import { accessibilityScanner } from "../helpers/accessibility";
import { test, expect, seedRecords, openForm } from "../helpers/fixtures";
import type { Page, TestInfo } from "@playwright/test";
import { writeFile } from "node:fs/promises";

async function checkAccessibility(page: Page, testInfo: TestInfo) {
  const result = await accessibilityScanner(page)
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  await writeFile(
    testInfo.outputPath("axe-results.json"),
    JSON.stringify(result, null, 2),
  );
  await testInfo.attach("axe-accessibility-results", {
    body: JSON.stringify(result, null, 2),
    contentType: "application/json",
  });
  expect(
    result.violations.map(({ id, impact, nodes }) => ({
      id,
      impact,
      targets: nodes.map((node) => node.target),
    })),
  ).toEqual([]);
}

test("accessibility: scanner still detects unnamed controls and preserves label queries", async ({
  page,
}) => {
  await page.setContent(
    '<main><h1 id="title">Scanner verification</h1><section aria-labelledby="title"><label id="field-label" for="field">Example field</label><input id="field" aria-labelledby="field-label"><button></button></section></main>',
  );
  const result = await accessibilityScanner(page)
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(result.violations.map((violation) => violation.id)).toContain(
    "button-name",
  );
  await expect(
    page.getByRole("textbox", { name: "Example field" }),
  ).toBeVisible();
});

for (const [route, heading] of [
  ["/dashboard", "Your impact, at a glance."],
  ["/dashboard/record-list", "Every delivery, recorded."],
  ["/dashboard/create-record", "Record a distribution."],
] as const) {
  test(`accessibility: ${route} has no detected WCAG A/AA violations`, async ({
    page,
  }, testInfo) => {
    await page.goto(route);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    await expect(
      page.getByText(
        /Loading your (overview|distribution records)|Loading recent activity/,
      ),
    ).toHaveCount(0);
    await checkAccessibility(page, testInfo);
  });
}

test("accessibility: populated records and keyboard sorting", async ({
  page,
  request,
  recordPrefix,
}, testInfo) => {
  await seedRecords(request, recordPrefix, 2);
  await page.goto("/dashboard/record-list");
  await page
    .getByRole("searchbox", { name: "Search records" })
    .fill(recordPrefix);
  const quantity = page.getByRole("columnheader", { name: /Quantity/ });
  const sorted = page.waitForResponse(
    (response) =>
      response.url().includes("sortBy=quantity") &&
      response.url().includes("order=asc"),
  );
  await quantity.focus();
  await quantity.press("Enter");
  await sorted;
  await expect(page.getByRole("rowheader").first()).toContainText(
    "Township 01",
  );
  // React Aria uses announcements rather than aria-sort on Android TalkBack.
  if (!testInfo.project.use.isMobile)
    await expect(quantity).toHaveAttribute("aria-sort", "ascending");
  await checkAccessibility(page, testInfo);
});

for (const slowOpening of [false, true]) {
  test(`accessibility: calendar dialog supports keyboard dismissal${slowOpening ? " after a slow opening animation" : ""}`, async ({
    page,
  }, testInfo) => {
    await openForm(page);
    if (slowOpening) {
      // Exercise the actual fade at a slower speed so an early scan cannot
      // accidentally pass just because the browser completed it quickly.
      await page.addStyleTag({
        content:
          '.date-picker__popover[data-entering="true"] { animation-duration: 2s !important; animation-timing-function: linear !important; }',
      });
    }
    const trigger = page.getByRole("button", { name: /^Calendar/ });
    await trigger.focus();
    await trigger.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    // Visibility allows partial opacity. Scan only after HeroUI's actual
    // entering animation completes, including on slower WebKit runs.
    await expect(dialog).not.toHaveAttribute("data-entering", "true");
    await expect(dialog).toHaveCSS("opacity", "1");
    await checkAccessibility(page, testInfo);
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
  });
}

test("accessibility: mobile navigation hides closed links and restores focus", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard/record-list");
  await expect(
    page.getByRole("heading", { name: "Every delivery, recorded." }),
  ).toBeVisible();
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const menu = page.getByRole("button", { name: "Open navigation" });
  await expect(nav).not.toBeVisible();
  await page.getByRole("link", { name: "Skip to content" }).focus();
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press(
    testInfo.project.name === "webkit" ? "Alt+Tab" : "Tab",
  );
  await expect(menu).toBeFocused();
  await menu.press("Enter");
  await expect(nav).toBeVisible();
  await expect(
    nav.getByRole("link", { name: "Overview", exact: true }),
  ).toBeFocused();
  const dialog = page.getByRole("dialog", { name: "Workspace navigation" });
  const close = dialog.getByRole("button", {
    name: "Close workspace navigation",
  });
  await close.focus();
  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog.getByRole("link", { name: "Record a distribution", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await checkAccessibility(page, testInfo);
  await page.keyboard.press("Escape");
  await expect(nav).not.toBeVisible();
  await expect(menu).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("accessibility: validation messages remain associated with form fields", async ({
  page,
}, testInfo) => {
  await openForm(page);
  await page.getByRole("button", { name: "Save distribution" }).click();
  await expect(page.getByRole("textbox", { name: /^Township/ })).toBeFocused();
  await checkAccessibility(page, testInfo);
});
