import React from "react";
import { useNavigate } from "react-router-dom";
import DashboardTable from "../components/DashboardTable";
import { Button } from "@heroui/button";

const DashboardPage = () => {
  const navigate = useNavigate();

  return (
    <section className="min-h-screen bg-gray-50 px-4 py-10 mb-6">
      {/* Header Section */}

      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">📋 Impact Dashboard</h1>
       
        <Button color="primary">Add New Record</Button>

      </div>

      {/* Table Section */}
      <DashboardTable />
    </section>
  );
};

export default DashboardPage;
