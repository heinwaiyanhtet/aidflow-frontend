import { useNavigate } from "react-router-dom";
import { useState, useMemo } from "react";
import DashboardTable from "../components/DashboardTable";
import DashboardChart from "../components/DashboardChart";
import useDistributions from "../hooks/useDistributions";
import {
  Button,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Selection,
} from "@heroui/react";

const chartTypeMap: Record<ChartType, string> = {
  bar: "Bar",
  line: "Line",
  pie: "Pie",
};

type ChartType = "bar" | "line" | "pie";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { distributions } = useDistributions();

  const [selectedChartKey, setSelectedChartKey] = useState<Selection>(new Set(["bar"]));

  const chartType = useMemo(() => {
    const selected = Array.from(selectedChartKey)[0];
    return (selected || "bar") as ChartType;
  }, [selectedChartKey]);

  const handleAddRecord = () => {
    navigate("/dashboard/create-record");
  };

  return (
    <section className="min-h-screen bg-gray-50 px-4 py-10 mb-6">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-800">📋 Impact Dashboard</h1>
        <Button color="primary" onClick={handleAddRecord}>
          Add New Record
        </Button>
      </div>

      <div className="max-w-5xl mx-auto mt-6 flex justify-end items-center gap-2">
        <label className="text-sm font-medium text-gray-700">Choose Chart Type:</label>
        <Dropdown>
          <DropdownTrigger>
            <Button className="capitalize" variant="bordered">
              {chartTypeMap[chartType]}
            </Button>
          </DropdownTrigger>
          <DropdownMenu
            disallowEmptySelection
            aria-label="Chart Type Selector"
            selectedKeys={selectedChartKey}
            selectionMode="single"
            variant="flat"
            onSelectionChange={setSelectedChartKey}
          >
            <DropdownItem key="bar">Bar</DropdownItem>
            <DropdownItem key="line">Line</DropdownItem>
            <DropdownItem key="pie">Pie</DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </div>

      <div className="max-w-5xl mx-auto mt-6">
        <DashboardChart distributions={distributions} chartType={chartType} />
      </div>

      <div className="max-w-5xl mx-auto mt-10 overflow-x-auto">
        <DashboardTable />
      </div>
    </section>
  );
};

export default DashboardPage;
