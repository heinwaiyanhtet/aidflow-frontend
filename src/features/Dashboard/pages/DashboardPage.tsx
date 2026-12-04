import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, Label, ListBox, Select } from "@heroui/react";
import {
  LuArrowRight,
  LuChartColumn,
  LuChartLine,
  LuChartPie,
  LuHeartHandshake,
  LuPlus,
} from "react-icons/lu";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import DashboardChart, {
  type ChartType,
  type GroupBy,
} from "../components/DashboardChart";
import DashboardOverview from "../components/DashboardOverview";
import { DistributionRows } from "../components/DashboardTable";
import useDistributions from "../hooks/useDistributions";

const groups = [
  { id: "township", name: "Township" },
  { id: "aidType", name: "Aid type" },
  { id: "date", name: "Date" },
];
const charts = [
  { id: "bar" as const, name: "Bar chart", icon: LuChartColumn },
  { id: "line" as const, name: "Line chart", icon: LuChartLine },
  { id: "pie" as const, name: "Pie chart", icon: LuChartPie },
];

export default function DashboardPage() {
  const [chartType, setChartType] = useState<ChartType>("bar");
  const [groupBy, setGroupBy] = useState<GroupBy>("township");
  const { distributions, total, loading, error, reload } = useDistributions({
    page: 1,
    limit: 1000,
  });
  const add = (
    <Link className="button button--primary" to="/dashboard/create-record">
      <LuPlus aria-hidden="true" /> Add distribution
    </Link>
  );
  return (
    <>
      <PageHeader
        eyebrow="The bigger picture"
        title="Your impact, at a glance."
        description="A clear view of the aid you’ve distributed and the communities you’ve reached."
        action={add}
      />
      {error ? (
        <div className="notice error" role="alert">
          We couldn’t load your overview. Check your connection and try again.
          <br />
          <Button variant="outline" onPress={reload}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          {!loading && total > distributions.length && (
            <div className="notice" role="status">
              Your summary and chart cover the latest{" "}
              {distributions.length.toLocaleString()} of{" "}
              {total.toLocaleString()} records. Open distribution records to
              search the full history.
            </div>
          )}
          <DashboardOverview
            distributions={distributions}
            total={total}
            loading={loading}
          />
          <div className="dashboard-grid">
            <section className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h2>Distribution overview</h2>
                  <p>Recorded quantities, grouped your way.</p>
                </div>
                <div className="chart-controls">
                  <Select
                    aria-label="Group distributions by"
                    value={groupBy}
                    onChange={(key) => {
                      if (groups.some((item) => item.id === key))
                        setGroupBy(key as GroupBy);
                    }}
                  >
                    <Label>Group by</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {groups.map((group) => (
                          <ListBox.Item
                            key={group.id}
                            id={group.id}
                            textValue={group.name}
                          >
                            {group.name}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>
                  <div
                    className="chart-type-switch"
                    role="group"
                    aria-label="Chart type"
                  >
                    {charts.map(({ id, name, icon: Icon }) => (
                      <button
                        key={id}
                        aria-label={name}
                        title={name}
                        aria-pressed={chartType === id}
                        onClick={() => setChartType(id)}
                      >
                        <Icon aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              {loading ? (
                <div className="loading-state" role="status">
                  Loading your overview…
                </div>
              ) : distributions.length ? (
                <DashboardChart
                  distributions={distributions}
                  chartType={chartType}
                  groupBy={groupBy}
                />
              ) : (
                <EmptyState
                  title="Make your first impact visible"
                  description="Your distributions will appear here as soon as you add a record. Every delivery helps build the bigger picture."
                  action={add}
                />
              )}
            </section>
            <aside className="panel insight-panel">
              <p className="insight-label">BEHIND THE NUMBERS</p>
              <span className="insight-icon">
                <LuHeartHandshake aria-hidden="true" />
              </span>
              <h2>
                Small records.
                <br />A bigger picture.
              </h2>
              <p>
                Every entry brings more clarity to the support reaching your
                communities. Keep your records up to date to see your work take
                shape.
              </p>
              <Link className="text-link" to="/dashboard/record-list">
                Explore your records <LuArrowRight aria-hidden="true" />
              </Link>
            </aside>
          </div>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Recent distributions</h2>
                <p>Your latest recorded activity.</p>
              </div>
              <Link className="text-link" to="/dashboard/record-list">
                View all records <LuArrowRight aria-hidden="true" />
              </Link>
            </div>
            {loading ? (
              <div className="loading-state" role="status">
                Loading recent activity…
              </div>
            ) : distributions.length ? (
              <DistributionRows distributions={distributions.slice(0, 5)} />
            ) : (
              <EmptyState
                title="No distributions recorded yet"
                description="Your most recent records will appear here. Add one manually or import your existing spreadsheet."
              />
            )}
          </section>
        </>
      )}
      <p className="page-footer">
        <LuHeartHandshake aria-hidden="true" /> A clearer view of the work that
        matters.
      </p>
    </>
  );
}
