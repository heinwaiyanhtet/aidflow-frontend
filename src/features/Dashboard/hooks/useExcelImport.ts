import { useState, type ChangeEvent } from "react";
import { validateDistribution, type DistributionInput } from "../validation";

function readFile(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () =>
      reject(new Error("Could not read this file. Choose it again to retry."));
    reader.onabort = () =>
      reject(new Error("File reading was interrupted. Please try again."));
    reader.readAsArrayBuffer(file);
  });
}

export default function useExcelImport() {
  const [uploading, setUploading] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<number | null>(null);

  const handleExcelUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    setImportError(null);
    setImportSuccess(null);
    try {
      if (!/\.xlsx?$/i.test(file.name))
        throw new Error("Choose an Excel file (.xlsx or .xls).");
      const XLSX = await import("xlsx");
      const workbook = XLSX.read(await readFile(file), {
        type: "array",
        cellDates: false,
      });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      if (!sheet)
        throw new Error(
          "This workbook is empty. Add some distribution records first.",
        );
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);
      if (!rows.length)
        throw new Error(
          "This spreadsheet is empty. Add some distribution records first.",
        );
      const toDate = (value: unknown): string => {
        if (typeof value === "number") {
          const d = XLSX.SSF.parse_date_code(value, {
            date1904: Boolean(workbook.Workbook?.WBProps?.date1904),
          });
          return d
            ? `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`
            : "";
        }
        if (
          typeof value === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(value.trim())
        )
          return value.trim();
        const date =
          value instanceof Date ? value : new Date(String(value ?? ""));
        if (Number.isNaN(date.getTime())) return "";
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      };
      const records: DistributionInput[] = rows.map((row, index) => {
        const record = {
          township: String(row.township ?? row.Township ?? "").trim(),
          aidType: String(row.aidType ?? row["Aid Type"] ?? "").trim(),
          quantity: Number(row.quantity ?? row.Quantity),
          date: toDate(row.date ?? row.Date),
        };
        const invalid = validateDistribution(record);
        if (invalid) throw new Error(`Row ${index + 2}: ${invalid}`);
        return record;
      });
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/distributions/import`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ records }),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Import failed. Please try again.");
      if (!Number.isInteger(result.count) || result.count < 0)
        throw new Error(
          "The server returned an unexpected import result. Check your records before retrying.",
        );
      setImportSuccess(result.count);
    } catch (cause) {
      setImportError(
        cause instanceof Error
          ? cause.message
          : "Could not process this spreadsheet.",
      );
    } finally {
      setUploading(false);
      input.value = "";
    }
  };
  return { handleExcelUpload, uploading, importError, importSuccess };
}
