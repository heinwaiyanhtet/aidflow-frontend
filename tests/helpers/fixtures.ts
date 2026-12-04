import {
  test as base,
  expect,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { apiOrigin, backendDirectory, testDatabaseUrl } from "./environment";

const backendRequire = createRequire(resolve(backendDirectory, "package.json"));
const { PrismaClient } = backendRequire("@prisma/client");
const prisma = new PrismaClient({
  datasources: { db: { url: testDatabaseUrl } },
});

export const test = base.extend<{ recordPrefix: string }>({
  recordPrefix: async ({}, use) => {
    const prefix = `pw-ui-${randomUUID()}`;
    try {
      await use(prefix);
    } finally {
      await prisma.distribution.deleteMany({
        where: { township: { startsWith: prefix } },
      });
    }
  },
  page: async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await use(page);
    expect(errors, "Uncaught errors in the real browser").toEqual([]);
  },
});
test.afterAll(async () => {
  await prisma.$disconnect();
});
export { expect, apiOrigin };

export async function seedRecords(
  request: APIRequestContext,
  prefix: string,
  count = 1,
) {
  const records = Array.from({ length: count }, (_, index) => ({
    township: `${prefix} Township ${String(index + 1).padStart(2, "0")}`,
    aidType: index % 2 ? "Water" : "Food",
    quantity: index + 1,
    date: "2026-12-04",
  }));
  const response = await request.post(`${apiOrigin}/api/distributions/import`, {
    data: { records },
  });
  expect(response.status()).toBe(201);
  expect((await response.json()).count).toBe(count);
  return records;
}

export async function fillDistribution(page: Page, township: string) {
  await page.getByRole("textbox", { name: /^Township/ }).fill(township);
  await page.getByRole("textbox", { name: /^Aid type/ }).fill("Food");
  await page.getByRole("spinbutton", { name: /^Quantity/ }).fill("25");
  await page.getByRole("button", { name: /^Calendar/ }).click();
  await page.getByRole("button", { name: /Friday, December 4, 2026/ }).click();
}

export async function openForm(page: Page) {
  await page.clock.setFixedTime(new Date("2026-12-04T06:00:00Z"));
  await page.goto("/dashboard/create-record");
  await expect(
    page.getByRole("heading", { name: "Record a distribution." }),
  ).toBeVisible();
}
