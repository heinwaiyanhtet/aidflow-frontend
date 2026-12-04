import { LuClipboardList, LuMapPin, LuPackage, LuShapes } from "react-icons/lu";
import type { Distribution } from "../hooks/useDistributions";

export default function DashboardOverview({
  distributions,
  total,
  loading,
}: {
  distributions: Distribution[];
  total: number;
  loading: boolean;
}) {
  const cards = [
    {
      label: "Distribution records",
      value: total,
      icon: LuClipboardList,
      color: "",
      note: "Total recorded deliveries",
    },
    {
      label: "Quantity recorded",
      value: distributions.reduce((sum, item) => sum + item.quantity, 0),
      icon: LuPackage,
      color: "teal",
      note: "Across the records in view",
    },
    {
      label: "Townships reached",
      value: new Set(
        distributions.map((item) => item.township.trim().toLocaleLowerCase()),
      ).size,
      icon: LuMapPin,
      color: "purple",
      note: "Locations in your records",
    },
    {
      label: "Aid categories",
      value: new Set(
        distributions.map((item) => item.aidType.trim().toLocaleLowerCase()),
      ).size,
      icon: LuShapes,
      color: "orange",
      note: "Types of support recorded",
    },
  ];
  return (
    <div
      className="stats-grid"
      aria-label="Distribution summary"
      aria-busy={loading}
    >
      {cards.map(({ label, value, icon: Icon, color, note }) => (
        <article className="panel stat-card" key={label}>
          <div className="stat-top">
            <h2 className="stat-label">{label}</h2>
            <span className={`stat-icon ${color}`}>
              <Icon aria-hidden="true" />
            </span>
          </div>
          <p className="stat-value">{loading ? "—" : value.toLocaleString()}</p>
          <p className="stat-note">{note}</p>
        </article>
      ))}
    </div>
  );
}
