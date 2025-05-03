// hooks/useExcelImport.ts
import { useState } from "react";
import * as XLSX from "xlsx";

export interface Distribution {
  township: string;
  aidType: string;
  quantity: number;
  date: string;
}


function parseExcelDate(excelDate: any): string {

  if (excelDate instanceof Date) {
    return excelDate.toISOString().split("T")[0];
  }

  if (typeof excelDate === "number") {

    const jsDate = new Date((excelDate - 25569) * 86400 * 1000);
    return jsDate.toISOString().split("T")[0];
  }

  if (typeof excelDate === "string") {
    const parsed = new Date(excelDate);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split("T")[0];
    }
  }

  return ""; 
}

const useExcelImport = () => {
  const [uploading, setUploading] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<number | null>(null);

  const handleExcelUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setImportError(null);
    setImportSuccess(null);

    const reader = new FileReader();

    reader.onload = async (evt) => {
      try {
        const data = new Uint8Array(evt.target!.result as ArrayBuffer);

        const workbook = XLSX.read(data, {
          type: "array",
          cellDates: true, 
        });

        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet);

        const records: Distribution[] = json.map((row) => ({
          township: String(row.township || row.Township || ""),
          aidType: String(row.aidType || row["Aid Type"] || ""),
          quantity: parseInt(row.quantity || row.Quantity || "0", 10),
          date: parseExcelDate(row.date || row.Date),
        }));

        const apiUrl = import.meta.env.VITE_API_URL;
        const API_URL = `${apiUrl}/distributions/import`;

        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ records }),
        });

        const result = await res.json();

        if (!res.ok) throw new Error(result.error || "Upload failed");

        setImportSuccess(result.count);

      } catch (err: any) {
        
        console.error("Upload failed:", err);
        setImportError(err.message || "Failed to process file.");
      } finally {
        setUploading(false);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  return {
    handleExcelUpload,
    uploading,
    importError,
    importSuccess,
  };
};

export default useExcelImport;
