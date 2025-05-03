import { useNavigate } from "react-router-dom";
import { useState, useMemo } from "react";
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
import { FaChevronDown } from "react-icons/fa";

type ChartType = "bar" | "line" | "pie";
type GroupBy = "township" | "aidType" | "date";

const DashboardPage = () => {
  const navigate = useNavigate();

  // Chart state
  const [selectedChartKey, setSelectedChartKey] = useState<Selection>(new Set(["bar"]));
  const [selectedGroupKey, setSelectedGroupKey] = useState<Selection>(new Set(["township"]));

  // Extract values

  const chartType = useMemo(() => Array.from(selectedChartKey)[0] as ChartType, [selectedChartKey]);
  const groupBy = useMemo(() => Array.from(selectedGroupKey)[0] as GroupBy, [selectedGroupKey]);

  const { distributions, loading, error } = useDistributions({
    page: 1,
    limit: 1000,
  });

  const handleAddRecord = () => {
    navigate("/dashboard/create-record");
  };

  return (
    <section className="md:w-3/4 sm:w-[400px] min-h-screen bg-gray-50 px-4 py-10 mb-6 sm:ml-64 lg:ml-80 lg:px-16 md:px-10 sm:px-6">
      {/* Page Header */}
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-800">📋 Impact Dashboard</h1>
        <Button color="primary" onClick={handleAddRecord}>
          Add New Record
        </Button>
      </div>

      {/* Controls */}
      <div className="max-w-4xl mx-auto mt-6 flex flex-wrap justify-end items-center gap-4">
        {/* Chart Type Selector */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Chart Type:</label>
          <Dropdown>
            <DropdownTrigger>
              <Button className="capitalize" variant="bordered">
                {chartType}
                <FaChevronDown />
              </Button>
            </DropdownTrigger>
            <DropdownMenu
              disallowEmptySelection
              aria-label="Chart Type"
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

        {/* Group By Selector */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Group By:</label>
          <Dropdown>
            <DropdownTrigger>
              <Button className="capitalize" variant="bordered">
                {groupBy}
                <FaChevronDown />
              </Button>
            </DropdownTrigger>
            <DropdownMenu
              disallowEmptySelection
              aria-label="Group By"
              selectedKeys={selectedGroupKey}
              selectionMode="single"
              variant="flat"
              onSelectionChange={setSelectedGroupKey}
            >
              <DropdownItem key="township">Township</DropdownItem>
              <DropdownItem key="aidType">Aid Type</DropdownItem>
              <DropdownItem key="date">Date</DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </div>
      </div>

      {/* Chart Display */}
      <div className="max-w-5xl mx-auto mt-6">
        {loading ? (
          <p className="text-center text-gray-500">Loading chart data...</p>
        ) : error ? (
          <p className="text-center text-red-500">Error: {error}</p>
        ) : (
          <DashboardChart
            distributions={distributions}
            chartType={chartType}
            groupBy={groupBy}
          />
        )}
      </div>
    </section>
  );
};

export default DashboardPage;
