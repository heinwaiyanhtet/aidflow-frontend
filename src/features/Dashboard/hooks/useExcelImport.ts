// hooks/useExcelImport.ts
import { useState } from "react";
import * as XLSX from "xlsx";

export interface Distribution {
  township: string;
  aidType: string;
  quantity: number;
  date: string;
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
        const workbook = XLSX.read(data, { type: "array" });

        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet);

        const records: Distribution[] = json.map((row) => ({
          township: String(row.township),
          aidType: String(row.aidType),
          quantity: parseInt(row.quantity, 10),
          date: new Date(row.date).toISOString().split("T")[0],
        }));

        const res = await fetch("http://mg0sockkwksgswsskso8w44o.194.195.90.205.sslip.io/api/distributions/import", {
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
