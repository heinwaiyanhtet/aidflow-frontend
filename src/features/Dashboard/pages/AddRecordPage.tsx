import React, { useEffect, useState } from "react";
import useCreateDistribution from "../hooks/useCreateDistribution";
import { Button, DatePicker, Form, Input } from "@heroui/react";
import { useNavigate } from "react-router-dom";
import useExcelImport from "../hooks/useExcelImport";

export default function AddRecordPage() {
  const navigate = useNavigate();

  // Hooks for form and import
  const { createDistribution, loading, success, error } = useCreateDistribution();
  const { handleExcelUpload, uploading, importError, importSuccess } = useExcelImport();

  const [formData, setFormData] = useState({
    township: "",
    aidType: "",
    quantity: "",
    location: "",
  });

  const [submitted, setSubmitted] = useState<any>(null);

  // Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      township: formData.township,
      aidType: formData.aidType,
      quantity: parseInt(formData.quantity, 10),
      date: new Date().toISOString().split("T")[0],
    };

    await createDistribution(payload);
    setSubmitted(payload);
  };

  // Reset form
  const handleReset = () => {
    setFormData({ township: "", aidType: "", quantity: "", location: "" });
    setSubmitted(null);
  };

  // Navigate after success
  useEffect(() => {
    if (success) {
      const timeout = setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
      return () => clearTimeout(timeout);
    }
  }, [success, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="w-full max-w-lg bg-white p-6 rounded-lg shadow-md">

        {/* Single Record Form Section */}
        <div className="border-b border-gray-200 pb-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">➤ Add Single Record</h2>
          <Form onSubmit={handleSubmit} onReset={handleReset}>
            <div className="mb-4 w-full">
              <Input
                isRequired
                label="Township"
                name="township"
                placeholder="Enter Township"
                value={formData.township}
                onChange={handleChange}
              />
            </div>

            <div className="mb-4 w-full">
              <Input
                isRequired
                label="Aid Type"
                name="aidType"
                placeholder="Enter Aid Type"
                value={formData.aidType}
                onChange={handleChange}
              />
            </div>

            <div className="mb-4 w-full">
              <Input
                isRequired
                label="Quantity"
                name="quantity"
                type="number"
                placeholder="Enter Quantity"
                value={formData.quantity}
                onChange={handleChange}
              />
            </div>

            <div className="mb-4 w-full">
              <DatePicker label="Date" variant="bordered" />
            </div>

            <div className="flex gap-4">
              <Button className="w-full" color="primary" type="submit" isDisabled={loading}>
                {loading ? "Submitting..." : "Submit"}
              </Button>
              <Button type="reset" variant="bordered">
                Reset
              </Button>
            </div>

            {success && (
              <p className="text-sm text-green-600 mt-4">✅ Record added successfully! Redirecting...</p>
            )}
            {error && <p className="text-sm text-red-600 mt-4">❌ Error: {error}</p>}
            {submitted && (
              <pre className="text-xs text-gray-600 mt-4 bg-gray-100 p-2 rounded">
                {JSON.stringify(submitted, null, 2)}
              </pre>
            )}
          </Form>
        </div>

        {/* Bulk Excel Upload Section */}
        <div>
          <h2 className="text-xl font-semibold mb-4">➤ Import Excel file ( multiple record )</h2>
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleExcelUpload}
            className="block w-full text-sm text-gray-500
                       file:mr-4 file:py-2 file:px-4
                       file:rounded-full file:border-0
                       file:text-sm file:font-semibold
                       file:bg-blue-50 file:text-blue-700
                       hover:file:bg-blue-100"
          />
          {uploading && <p className="text-sm text-blue-600 mt-2">Uploading...</p>}

          {
          importSuccess && (
            <p className="text-sm text-green-600 mt-2">✅ Successfully imported {importSuccess} records.</p>
          )}

          {importError && (
            <p className="text-sm text-red-600 mt-2">❌ {importError}</p>
          )}
        </div>
      </div>
    </div>
  );
}
