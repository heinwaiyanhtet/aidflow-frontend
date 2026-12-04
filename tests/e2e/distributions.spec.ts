import * as XLSX from "xlsx";
import { readFile } from "node:fs/promises";
import {
  test,
  expect,
  apiOrigin,
  seedRecords,
  fillDistribution,
  openForm,
} from "../helpers/fixtures";

test("overview explains an empty workspace and offers a working entry action", async ({
  page,
}) => {
  await page.route("**/api/distributions?**", (route) =>
    route.fulfill({
      json: {
        data: [],
        pagination: { total: 0, page: 1, limit: 1000, pages: 0 },
      },
    }),
  );
  await page.goto("/");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole("heading", { name: "Make your first impact visible" }),
  ).toBeVisible();
  await page
    .getByRole("main")
    .getByRole("link", { name: "Add distribution", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Record a distribution." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to records" }).click();
  await expect(
    page.getByRole("heading", { name: "Every delivery, recorded." }),
  ).toBeVisible();
});

test("required form fields prevent an empty save", async ({ page }) => {
  await openForm(page);
  const writes: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") writes.push(request.url());
  });
  await page.getByRole("button", { name: "Save distribution" }).click();
  await expect(page.getByRole("textbox", { name: /^Township/ })).toBeFocused();
  expect(writes).toEqual([]);
  await expect(
    page.getByText("Distribution saved.", { exact: false }),
  ).not.toBeVisible();
});

test("saves through the real form and shows the persisted record", async ({
  page,
  request,
  recordPrefix,
}) => {
  await openForm(page);
  await fillDistribution(page, recordPrefix);
  await page.getByRole("button", { name: "Save distribution" }).click();
  await expect(page.getByRole("status")).toContainText("Distribution saved");
  const result = await request.get(`${apiOrigin}/api/distributions`, {
    params: { search: recordPrefix },
  });
  expect((await result.json()).data).toEqual([
    expect.objectContaining({
      township: recordPrefix,
      aidType: "Food",
      quantity: 25,
      date: "2026-12-04T00:00:00.000Z",
    }),
  ]);
  await page.getByRole("link", { name: "View records", exact: true }).click();
  await page
    .getByRole("searchbox", { name: "Search records" })
    .fill(recordPrefix);
  await expect(
    page.getByRole("rowheader", { name: recordPrefix, exact: true }),
  ).toBeVisible();
});

test("a failed save retains the entered details and can be retried", async ({
  page,
  recordPrefix,
}) => {
  let fail = true;
  await page.route("**/api/distributions", async (route) => {
    if (route.request().method() === "POST" && fail) {
      fail = false;
      await route.fulfill({
        status: 503,
        json: { error: "Temporary service problem" },
      });
    } else await route.continue();
  });
  await openForm(page);
  await fillDistribution(page, recordPrefix);
  await page.getByRole("button", { name: "Save distribution" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Temporary service problem",
  );
  await expect(page.getByRole("textbox", { name: /^Township/ })).toHaveValue(
    recordPrefix,
  );
  await expect(page.getByRole("spinbutton", { name: /^Quantity/ })).toHaveValue(
    "25",
  );
  await page.getByRole("button", { name: "Save distribution" }).click();
  await expect(page.getByRole("status")).toContainText("Distribution saved");
});

test("search, quantity sorting, and pagination operate on server records", async ({
  page,
  request,
  recordPrefix,
}) => {
  await seedRecords(request, recordPrefix, 12);
  await page.goto("/dashboard/record-list");
  await page
    .getByRole("searchbox", { name: "Search records" })
    .fill(recordPrefix);
  await expect(page.getByText("Page 1 of 2")).toBeVisible();
  await page.getByRole("columnheader", { name: /Quantity/ }).click();
  await expect(page.getByRole("rowheader").first()).toContainText(
    "Township 01",
  );
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByText("Page 2 of 2")).toBeVisible();
  await expect(page.getByRole("rowheader")).toHaveCount(2);
  await expect(page.getByRole("rowheader").first()).toContainText(
    "Township 11",
  );
  await page
    .getByRole("searchbox", { name: "Search records" })
    .fill(`${recordPrefix}-missing`);
  await expect(
    page.getByRole("heading", { name: "No matching records" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(
    page.getByRole("searchbox", { name: "Search records" }),
  ).toHaveValue("");
});

test("records recover after a failed request", async ({
  page,
  request,
  recordPrefix,
}) => {
  await seedRecords(request, recordPrefix);
  let fail = true;
  await page.route("**/api/distributions?**", async (route) => {
    if (fail) {
      fail = false;
      await route.fulfill({ status: 503, json: { error: "Try again" } });
    } else await route.continue();
  });
  await page.goto("/dashboard/record-list");
  await expect(page.getByRole("alert")).toContainText(
    "couldn’t load your records",
  );
  await page.getByRole("button", { name: "Try again" }).click();
  await page
    .getByRole("searchbox", { name: "Search records" })
    .fill(recordPrefix);
  await expect(page.getByRole("rowheader")).toHaveCount(1);
  await expect(page.getByRole("alert")).not.toBeVisible();
});

test("imports a native Excel date without shifting the Myanmar calendar date", async ({
  page,
  request,
  recordPrefix,
}) => {
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet([
    ["Township", "Aid Type", "Quantity", "Date"],
    [recordPrefix, "Food", 42, 46360],
  ]);
  sheet.D2.z = "yyyy-mm-dd";
  XLSX.utils.book_append_sheet(workbook, sheet, "Distributions");
  await openForm(page);
  await page.getByLabel("Import Excel spreadsheet").setInputFiles({
    name: "records.xlsx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }),
  });
  await expect(page.getByRole("status")).toContainText(
    "1 record imported successfully",
  );
  const result = await request.get(`${apiOrigin}/api/distributions`, {
    params: { search: recordPrefix },
  });
  expect((await result.json()).data).toEqual([
    expect.objectContaining({
      township: recordPrefix,
      quantity: 42,
      date: "2026-12-04T00:00:00.000Z",
    }),
  ]);
});

test("rejects empty spreadsheets and provides a usable blank template", async ({
  page,
}) => {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet([["Township", "Aid Type", "Quantity", "Date"]]),
    "Distributions",
  );
  await openForm(page);
  await page.getByLabel("Import Excel spreadsheet").setInputFiles({
    name: "empty.xlsx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }),
  });
  await expect(page.getByRole("alert")).toContainText("spreadsheet is empty");
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download blank template" }).click();
  const download = await downloaded;
  expect(download.suggestedFilename()).toBe("distribution-template.xlsx");
  const path = await download.path();
  const template = XLSX.read(await readFile(path!), { type: "buffer" });
  expect(
    XLSX.utils.sheet_to_json(template.Sheets[template.SheetNames[0]], {
      header: 1,
    }),
  ).toEqual([["Township", "Aid Type", "Quantity", "Date"]]);
});

test("chart controls remain usable with real recorded quantities", async ({
  page,
  request,
  recordPrefix,
}) => {
  await seedRecords(request, recordPrefix, 2);
  await page.goto("/dashboard");
  await expect(
    page.getByRole("img", { name: /Recorded quantities by township/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Line chart", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Line chart", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /Group distributions by/ }).click();
  await page.getByRole("option", { name: "Date", exact: true }).click();
  await expect(
    page.getByRole("img", { name: /Recorded quantities by date/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Pie chart", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Pie chart", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("chart aggregates keep separate years and expose the recorded quantities", async ({
  page,
}) => {
  await page.route("**/api/distributions?**", (route) =>
    route.fulfill({
      json: {
        data: [
          {
            id: 1,
            township: "Bago",
            aidType: "Food",
            quantity: 10,
            date: "2025-12-04T00:00:00.000Z",
          },
          {
            id: 2,
            township: "Bago",
            aidType: "Food",
            quantity: 20,
            date: "2026-12-04T00:00:00.000Z",
          },
        ],
        pagination: { total: 2, page: 1, limit: 1000, pages: 1 },
      },
    }),
  );
  await page.goto("/dashboard");
  await expect(
    page.getByRole("img", {
      name: "Recorded quantities by township. Bago: 30",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Group distributions by/ }).click();
  await page.getByRole("option", { name: "Date", exact: true }).click();
  await expect(
    page.getByRole("img", {
      name: "Recorded quantities by date. 4 Dec 2025: 10. 4 Dec 2026: 20",
    }),
  ).toBeVisible();
});

test("partial summaries disclose the 1000-record window", async ({ page }) => {
  const records = Array.from({ length: 1000 }, (_, index) => ({
    id: index + 1,
    township: "Bago",
    aidType: "Food",
    quantity: 2,
    date: "2026-12-04T00:00:00.000Z",
  }));
  await page.route("**/api/distributions?**", (route) =>
    route.fulfill({
      json: {
        data: records,
        pagination: { total: 1001, page: 1, limit: 1000, pages: 2 },
      },
    }),
  );
  await page.goto("/dashboard");
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Your summary and chart cover" }),
  ).toContainText("latest 1,000 of 1,001 records");
  await expect(
    page
      .getByRole("article")
      .filter({ has: page.getByRole("heading", { name: "Quantity recorded" }) })
      .getByText("2,000", { exact: true }),
  ).toBeVisible();
});

test("failed Excel imports release the upload control and allow the same file to retry", async ({
  page,
  request,
  recordPrefix,
}) => {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet([
      {
        Township: recordPrefix,
        "Aid Type": "Food",
        Quantity: 7,
        Date: "2026-12-04",
      },
    ]),
    "Distributions",
  );
  const file = {
    name: "retry.xlsx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }),
  };
  let fail = true;
  await page.route("**/api/distributions/import", async (route) => {
    if (fail) {
      fail = false;
      await route.fulfill({
        status: 503,
        json: { error: "Import temporarily unavailable" },
      });
    } else await route.continue();
  });
  await openForm(page);
  const upload = page.getByLabel("Import Excel spreadsheet");
  await upload.setInputFiles(file);
  await expect(page.getByRole("alert")).toContainText(
    "Import temporarily unavailable",
  );
  await expect(upload).toBeEnabled();
  await upload.setInputFiles(file);
  await expect(page.getByRole("status")).toContainText(
    "1 record imported successfully",
  );
  const result = await request.get(`${apiOrigin}/api/distributions`, {
    params: { search: recordPrefix },
  });
  expect((await result.json()).data).toHaveLength(1);
});
