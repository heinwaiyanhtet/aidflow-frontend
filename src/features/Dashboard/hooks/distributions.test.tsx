import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import * as XLSX from "xlsx";
import useDistributions from "./useDistributions";
import useCreateDistribution from "./useCreateDistribution";
import useExcelImport from "./useExcelImport";
import type { ChangeEvent } from "react";

const record = {
  id: 1,
  township: "Bago",
  aidType: "Food",
  quantity: 12,
  date: "2026-12-04",
};
const page = (data = [record]) => ({
  data,
  pagination: { total: data.length },
});
const ok = (value: unknown) =>
  new Response(JSON.stringify(value), { status: 200 });

describe("distribution requests", () => {
  it("clears a previous error when a later search succeeds", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response("", { status: 500 }))
        .mockResolvedValueOnce(ok(page())),
    );
    const { result, rerender } = renderHook(
      ({ search }) => useDistributions({ search }),
      { initialProps: { search: "missing" } },
    );
    await waitFor(() => expect(result.current.error).toBeTruthy());
    rerender({ search: "Bago" });
    await waitFor(() => expect(result.current.distributions).toHaveLength(1));
    expect(result.current.error).toBeNull();
  });

  it("does not replace current search results with a late old response", async () => {
    let resolveOld!: (response: Response) => void;
    const old = new Promise<Response>((resolve) => {
      resolveOld = resolve;
    });
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockReturnValueOnce(old)
        .mockResolvedValueOnce(
          ok(page([{ ...record, id: 2, township: "Mandalay" }])),
        ),
    );
    const { result, rerender } = renderHook(
      ({ search }) => useDistributions({ search }),
      { initialProps: { search: "Bago" } },
    );
    rerender({ search: "Mandalay" });
    await waitFor(() =>
      expect(result.current.distributions[0]?.township).toBe("Mandalay"),
    );
    await act(async () => {
      resolveOld(ok(page()));
    });
    expect(result.current.distributions[0]?.township).toBe("Mandalay");
  });

  it("rejects an invalid quantity before saving", async () => {
    const fetch = vi.fn().mockResolvedValue(ok(record));
    vi.stubGlobal("fetch", fetch);
    const { result } = renderHook(useCreateDistribution);
    await act(async () => {
      await result.current.createDistribution({ ...record, quantity: 0 });
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(result.current.success).toBe(false);
    expect(result.current.error).toMatch(/quantity/i);
  });

  it("returns a failed save without claiming success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "Database unavailable" }), {
          status: 500,
        }),
      ),
    );
    const { result } = renderHook(useCreateDistribution);
    let saved: unknown;
    await act(async () => {
      saved = await result.current.createDistribution(record);
    });
    expect(saved).toBe(false);
    expect(result.current.success).toBe(false);
    expect(result.current.error).toBeTruthy();
  });
});

function upload(rows: Record<string, unknown>[]) {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(rows),
    "Distributions",
  );
  const file = new File(
    [XLSX.write(workbook, { type: "array", bookType: "xlsx" })],
    "records.xlsx",
  );
  return {
    target: { files: [file], value: "records.xlsx" },
  } as unknown as ChangeEvent<HTMLInputElement>;
}

describe("spreadsheet import", () => {
  it("preserves the calendar date of a native Excel date cell in Myanmar", async () => {
    const fetch = vi.fn().mockResolvedValue(ok({ count: 1 }));
    vi.stubGlobal("fetch", fetch);
    const workbook = XLSX.utils.book_new();
    const sheet = XLSX.utils.aoa_to_sheet([
      ["Township", "Aid Type", "Quantity", "Date"],
      ["Bago", "Food", 12, 46360],
    ]);
    sheet.D2.z = "yyyy-mm-dd";
    XLSX.utils.book_append_sheet(workbook, sheet, "Distributions");
    const file = new File(
      [XLSX.write(workbook, { type: "array", bookType: "xlsx" })],
      "dates.xlsx",
    );
    const event = {
      target: { files: [file], value: "dates.xlsx" },
    } as unknown as ChangeEvent<HTMLInputElement>;
    const { result } = renderHook(useExcelImport);
    await act(async () => {
      await result.current.handleExcelUpload(event);
    });
    await waitFor(() => expect(result.current.importSuccess).toBe(1));
    expect(JSON.parse(fetch.mock.calls[0][1].body).records[0].date).toBe(
      "2026-12-04",
    );
  });
  it("rejects an empty workbook instead of claiming an import succeeded", async () => {
    const fetch = vi.fn().mockResolvedValue(ok({ count: 0 }));
    vi.stubGlobal("fetch", fetch);
    const { result } = renderHook(useExcelImport);
    await act(async () => {
      await result.current.handleExcelUpload(upload([]));
    });
    await waitFor(() => expect(result.current.uploading).toBe(false));
    expect(fetch).not.toHaveBeenCalled();
    expect(result.current.importError).toMatch(/empty|no records/i);
  });

  it("preserves supported spreadsheet headings and sends all records together", async () => {
    const fetch = vi.fn().mockResolvedValue(ok({ count: 1 }));
    vi.stubGlobal("fetch", fetch);
    const { result } = renderHook(useExcelImport);
    await act(async () => {
      await result.current.handleExcelUpload(
        upload([
          {
            Township: "Bago",
            "Aid Type": "Food",
            Quantity: 12,
            Date: "2026-12-04",
          },
        ]),
      );
    });
    await waitFor(() => expect(result.current.importSuccess).toBe(1));
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
      records: [
        { township: "Bago", aidType: "Food", quantity: 12, date: "2026-12-04" },
      ],
    });
  });
});
