import React, { useEffect } from "react";
import useCreateDistribution from "../hooks/useCreateDistribution";
import { Button, DatePicker, Form, Input } from "@heroui/react";
import { useNavigate } from "react-router-dom"; // Import navigation
import useExcelImport from "../hooks/useExcelImport";

export default function AddRecordPage() {

  const navigate = useNavigate(); 
  const { createDistribution, loading, success, error } = useCreateDistribution();
  const { handleExcelUpload, uploading, importError, importSuccess } = useExcelImport();

  const [formData, setFormData] = React.useState({
    township: "",
    aidType: "",
    quantity: "",
    location: "", 
  });

  const [submitted, setSubmitted] = React.useState<any>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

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

  const handleReset = () => {
    setFormData({ township: "", aidType: "", quantity: "", location: "" });
    setSubmitted(null);
  };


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
        <h1 className="text-2xl font-bold text-center mb-6">Add New Record</h1>

        <Form className="p-4" onSubmit={handleSubmit} onReset={handleReset}>
          <div className="mb-4 w-full">
            <Input
              isRequired
              className="w-full"
              label="Township"
              labelPlacement="outside"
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
              labelPlacement="outside"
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
              labelPlacement="outside"
              name="quantity"
              placeholder="Enter Quantity"
              type="number"
              value={formData.quantity}
              onChange={handleChange}
            />
          </div>

          <div className="mb-4 w-full">
            <div className="flex w-full flex-wrap md:flex-nowrap mb-6 md:mb-0 gap-4">
              <DatePicker label={"Birth date"} variant="bordered" />
            </div>
          </div>

          <div className="flex gap-4 mt-4">
            <Button className="w-full" color="primary" type="submit" isDisabled={loading}>
              {loading ? "Submitting..." : "Submit"}
            </Button>
            <Button type="reset" variant="bordered">
              Reset
            </Button>
          </div>


          <div className="mt-6">
                <label className="block font-medium mb-4">Upload Excel File</label>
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
                {importSuccess && (
                  <p className="text-sm text-green-600 mt-2">
                    ✅ Successfully imported {importSuccess} records.
                  </p>
                )}
                {importError && (
                  <p className="text-sm text-red-600 mt-2">❌ {importError}</p>
                )}
          </div>






          {success && (
            <div className="text-sm text-green-600 mt-4">✅ Record added successfully! Redirecting...</div>
          )}

          {error && (
            <div className="text-sm text-red-600 mt-4">❌ Error: {error}</div>
          )}

          {submitted && (
            <div className="text-sm text-gray-600 mt-4">
              Submitted data: <pre>{JSON.stringify(submitted, null, 2)}</pre>
            </div>
          )}
        </Form>
      </div>
    </div>
  );
}
