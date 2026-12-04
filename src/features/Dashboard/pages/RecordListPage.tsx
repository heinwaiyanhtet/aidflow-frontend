import { Link } from "react-router-dom";
import { LuPlus } from "react-icons/lu";
import PageHeader from "@/components/PageHeader";
import DashboardTable from "../components/DashboardTable";

export default function RecordListPage() {
  return (
    <>
      <PageHeader
        eyebrow="Your distribution history"
        title="Every delivery, recorded."
        description="Search, sort, and keep track of the support your team has distributed."
        action={
          <Link
            className="button button--primary"
            to="/dashboard/create-record"
          >
            <LuPlus aria-hidden="true" /> Add distribution
          </Link>
        }
      />
      <DashboardTable />
    </>
  );
}
