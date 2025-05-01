import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface Distribution {
  id: number;
  township: string;
  aidType: string;
  quantity: number;
  date: string;
}

interface DashboardChartProps {
  distributions: Distribution[];
}

const DashboardChart: React.FC<DashboardChartProps> = ({ distributions }) => {
  const townshipTotals = distributions.reduce((acc: Record<string, number>, curr) => {
    acc[curr.township] = (acc[curr.township] || 0) + curr.quantity;
    return acc;
  }, {});

  const chartData = {
    labels: Object.keys(townshipTotals),
    datasets: [
      {
        label: "Total Quantity by Township",
        data: Object.values(townshipTotals),
        backgroundColor: "rgba(54, 162, 235, 0.6)",
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
    legend: { position: "top" as const },
    title: {
        display: true,
        text: "Aid Distribution Overview",
    },
    },
  };

  return (
    <div className="mt-8 bg-white p-4 rounded shadow-md">
      <h2 className="text-lg font-semibold mb-4">📊 Aid Distribution by Township</h2>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default DashboardChart;
