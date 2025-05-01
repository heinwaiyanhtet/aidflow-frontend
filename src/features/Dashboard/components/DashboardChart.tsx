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
  date: string;
}

interface DashboardChartProps {
  distributions: Distribution[];
  chartType: "bar" | "line" | "pie";
}

const DashboardChart: React.FC<DashboardChartProps> = ({
  distributions,
  chartType,
}) => {
  const townshipTotals = distributions.reduce(
    (acc: Record<string, number>, curr) => {
      acc[curr.township] = (acc[curr.township] || 0) + curr.quantity;
      return acc;
    },
    {}
  );

  const labels = Object.keys(townshipTotals);
  const dataValues = Object.values(townshipTotals);

  const chartData = {
    labels,
    datasets: [
      {
        label: "Total Quantity by Township",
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
        text: "Aid Distribution Overview",
      },
    },
  };

  return (
    <div className="mt-8 bg-white p-4 rounded shadow-md">
      <h2 className="text-lg font-semibold mb-4">📊 Aid Distribution by Township</h2>
      {chartType === "bar" && <Bar data={chartData} options={options} />}
      {chartType === "line" && <Line data={chartData} options={options} />}
      {chartType === "pie" && <Pie data={chartData} options={options} />}
    </div>
  );
};

export default DashboardChart;
