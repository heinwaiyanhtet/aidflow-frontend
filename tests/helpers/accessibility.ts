import AxeBuilder from "@axe-core/playwright";
import axe from "axe-core";
import type { Page } from "@playwright/test";

export function accessibilityScanner(page: Page) {
  if (page.context().browser()?.browserType().name() !== "firefox")
    return new AxeBuilder({ page });
  // Firefox build1572 crashes when the page and Playwright both read native ARIA
  // element reflections. Keep every rule enabled, but let axe resolve the app's
  // attribute-based relations directly. Remove after the fixed Firefox ships.
  // https://github.com/microsoft/playwright/issues/44135
  const relations = [
    "aria-actions",
    "aria-activedescendant",
    "aria-controls",
    "aria-describedby",
    "aria-details",
    "aria-errormessage",
    "aria-flowto",
    "aria-labelledby",
    "aria-owns",
  ];
  const ariaAttrs = Object.fromEntries(
    relations.map((attribute) => [attribute, { prop: "" }]),
  );
  return new AxeBuilder({
    page,
    axeSource: `${axe.source}\n;axe.configure({standards:{ariaAttrs:${JSON.stringify(ariaAttrs)}}});`,
  });
}
