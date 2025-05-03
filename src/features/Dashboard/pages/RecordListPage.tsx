import { useNavigate } from "react-router-dom";
import DashboardTable from "../components/DashboardTable";

import {
  Button,
} from "@heroui/react";



const RecordList = () => {

  const navigate = useNavigate();


  const handleAddRecord = () => {
    navigate("/dashboard/create-record");
  };

  return (
    
    <section className="sm:ml-64 lg:ml-64 min-h-screen bg-gray-50 px-4 py-10 mb-6">

      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        <h1 className="text-2xl font-bold text-gray-800">📋 Impact Dashboard</h1>

        <Button color="primary" onClick={handleAddRecord}>
          Add New Record
        </Button>

      </div>



      
      <div className="max-w-5xl mx-auto mt-10 overflow-x-auto">

        <DashboardTable />

      </div>

    </section>


  );
};

export default RecordList;
