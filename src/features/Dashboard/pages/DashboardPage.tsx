import { useNavigate } from "react-router-dom";
import DashboardTable from "../components/DashboardTable";
import { Button } from "@heroui/button";
import DashboardChart from "../components/DashboardChart";
import useDistributions from "../hooks/useDistributions";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { distributions } = useDistributions();

  const handleAddRecord = () => {
    navigate("/dashboard/create-record");
  };
  return (
    <section className="min-h-screen bg-gray-50 px-4 py-10 mb-6">

      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">📋 Impact Dashboard</h1>
       
        <Button color="primary" onClick={handleAddRecord}>
          Add New Record
        </Button>

      </div>

        <DashboardChart distributions={distributions} />

        <DashboardTable />


    </section>
  );
};

export default DashboardPage;
