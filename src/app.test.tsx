import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RouterProvider } from "react-router-dom";
import { expect, it, vi } from "vitest";
import router from "./router";

it("opens the overview and reaches the real distribution form through navigation", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation(
      async () =>
        new Response(
          JSON.stringify({
            data: [],
            pagination: { total: 0, page: 1, limit: 1000, pages: 0 },
          }),
          { status: 200 },
        ),
    ),
  );
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { name: "Your impact, at a glance." });
  expect(
    screen.getByRole("navigation", { name: "Main navigation" }),
  ).toBeTruthy();
  expect(
    await screen.findByRole("heading", {
      name: "Make your first impact visible",
    }),
  ).toBeTruthy();
  await userEvent.click(
    within(
      screen.getByRole("navigation", { name: "Main navigation" }),
    ).getByRole("link", { name: "Add distribution" }),
  );
  await screen.findByRole("heading", { name: "Record a distribution." });
  expect(screen.getByRole("textbox", { name: /Township/ })).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Save distribution" }),
  ).toBeTruthy();
  await userEvent.click(
    screen.getByRole("button", { name: "Save distribution" }),
  );
  expect(screen.queryByText(/Distribution saved/)).toBeNull();
  expect(fetch).toHaveBeenCalledTimes(1);
});
