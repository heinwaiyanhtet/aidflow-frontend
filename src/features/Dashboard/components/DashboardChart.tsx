import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  ArcElement,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Line, Pie } from "react-chartjs-2";
import type { Distribution } from "../hooks/useDistributions";

ChartJS.register(
  CategoryScale,
  LinearScale,
  ArcElement,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
);
export type ChartType = "bar" | "line" | "pie";
export type GroupBy = "township" | "aidType" | "date";

export default function DashboardChart({
  distributions,
  chartType,
  groupBy,
}: {
  distributions: Distribution[];
  chartType: ChartType;
  groupBy: GroupBy;
}) {
  const grouped = distributions.reduce((totals, record) => {
    const key = groupBy === "date" ? record.date.slice(0, 10) : record[groupBy];
    totals.set(key, (totals.get(key) || 0) + record.quantity);
    return totals;
  }, new Map<string, number>());
  const entries = [...grouped.entries()];
  if (groupBy === "date") entries.sort(([a], [b]) => a.localeCompare(b));
  const labels = entries.map(([label]) =>
    groupBy === "date"
      ? new Intl.DateTimeFormat("en-GB", {
          month: "short",
          day: "numeric",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(label))
      : label,
  );
  const values = entries.map(([, value]) => value);
  const common = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: chartType === "pie",
        position: "bottom" as const,
        labels: {
          color: "#5f7086",
          usePointStyle: true,
          boxWidth: 6,
          padding: 18,
          font: { size: 10 },
        },
      },
    },
  };
  const scales = {
    x: {
      grid: { display: false },
      border: { display: false },
      ticks: { color: "#5f7086", font: { size: 10 }, maxRotation: 30 },
    },
    y: {
      beginAtZero: true,
      border: { display: false },
      grid: { color: "#edf1f7" },
      ticks: { color: "#5f7086", precision: 0, font: { size: 10 } },
    },
  };
  const accessible = {
    role: "img",
    "aria-label": `Recorded quantities by ${groupBy === "aidType" ? "aid type" : groupBy}. ${entries.map(([, value], index) => `${labels[index]}: ${value}`).join(". ")}`,
  };
  const data = {
    labels,
    datasets: [{ label: "Recorded quantity", data: values }],
  };
  return (
    <div className="chart-frame">
      {chartType === "bar" && (
        <Bar
          {...accessible}
          options={{ ...common, scales }}
          data={{
            labels,
            datasets: [
              {
                ...data.datasets[0],
                backgroundColor: "#638ff0",
                borderRadius: 5,
                maxBarThickness: 38,
              },
            ],
          }}
        />
      )}
      {chartType === "line" && (
        <Line
          {...accessible}
          options={{ ...common, scales }}
          data={{
            labels,
            datasets: [
              {
                ...data.datasets[0],
                borderColor: "#4d7ee6",
                backgroundColor: "#4d7ee6",
                borderWidth: 2.5,
                pointRadius: 3,
                pointHoverRadius: 5,
                tension: 0.3,
              },
            ],
          }}
        />
      )}
      {chartType === "pie" && (
        <Pie
          {...accessible}
          options={common}
          data={{
            labels,
            datasets: [
              {
                ...data.datasets[0],
                backgroundColor: [
                  "#638ff0",
                  "#7ec9bd",
                  "#aa94e7",
                  "#efbd7c",
                  "#91b6e6",
                  "#e8a4ba",
                ],
                borderWidth: 3,
                borderColor: "#fff",
              },
            ],
          }}
        />
      )}
    </div>
  );
}
