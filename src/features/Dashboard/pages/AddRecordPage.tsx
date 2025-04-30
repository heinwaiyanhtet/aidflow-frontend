import React from "react";
import { Form, Input, Button } from "@heroui/react";

export default function AddRecordPage() {
  const [submitted, setSubmitted] = React.useState(null);
  const [errors, setErrors] = React.useState({});

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="w-full max-w-lg bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center mb-6">Add New Record</h1>
        <Form className="p-4">
          <div className="mb-4 w-full">
            <Input
              isRequired
              className="w-full"
              label="Township"
              labelPlacement="outside"
              name="township"
              placeholder="Enter Township"
            />
          </div>

          <div className="mb-4 w-full">
            <Input
              isRequired
              label="Aid Type"
              labelPlacement="outside"
              name="aidType"
              placeholder="Enter Aid Type"
              type="text"
            />
          </div>

          <div className="mb-4 w-full">
            <Input
              isRequired
              label="Quantity"
              labelPlacement="outside"
              name="quantity"
              placeholder="Enter Quantity"
            />
          </div>

          <div className="mb-4 w-full">
            <Input
              isRequired
              className="w-full"
              label="Location"
              labelPlacement="outside"
              name="location"
              placeholder="Enter Location"
            />
          </div>

          <div className="flex gap-4 mt-4">
            <Button className="w-full" color="primary" type="submit">
              Submit
            </Button>
            <Button type="reset" variant="bordered">
              Reset
            </Button>
          </div>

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
