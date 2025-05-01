import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  ArcElement,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Line, Pie } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  ArcElement,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

interface Distribution {
  id: number;
  township: string;
  aidType: string;
  quantity: number;
  date: string; // assume format like "2025-05-01"
}

interface DashboardChartProps {
  distributions: Distribution[];
  chartType: "bar" | "line" | "pie";
  groupBy: "township" | "aidType" | "date";
}

const DashboardChart: React.FC<DashboardChartProps> = ({
  distributions,
  chartType,
  groupBy,
}) => {
  // Grouping Logic (dynamic)
  const groupedTotals = distributions.reduce((acc: Record<string, number>, curr) => {
    let key = curr[groupBy];
  
    // Format the key if grouping by date
    if (groupBy === "date") {
      key = new Date(key).toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }); 
    }
  
    acc[key] = (acc[key] || 0) + curr.quantity;
    return acc;
  }, {});
  

  const labels = Object.keys(groupedTotals);
  const dataValues = Object.values(groupedTotals);

  const chartData = {
    labels,
    datasets: [
      {
        label: `Total Quantity by ${groupBy.charAt(0).toUpperCase() + groupBy.slice(1)}`,
        data: dataValues,
        backgroundColor: [
          "rgba(54, 162, 235, 0.6)",
          "rgba(255, 99, 132, 0.6)",
          "rgba(255, 206, 86, 0.6)",
          "rgba(75, 192, 192, 0.6)",
          "rgba(153, 102, 255, 0.6)",
          "rgba(255, 159, 64, 0.6)",
        ],
        borderColor: "rgba(54, 162, 235, 1)",
        borderWidth: 1,
        fill: false,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "top" as const },
      title: {
        display: true,
        text: `Aid Distribution Overview (Grouped by ${groupBy})`,
      },
    },
  };

  return (
    <div className="mt-8 bg-white p-4 rounded shadow-md">
      <h2 className="text-lg font-semibold mb-4">📊 Distribution by {groupBy}</h2>
      {chartType === "bar" && <Bar data={chartData} options={options} />}
      {chartType === "line" && <Line data={chartData} options={options} />}
      {chartType === "pie" && <Pie data={chartData} options={options} />}
    </div>
  );
};

export default DashboardChart;
