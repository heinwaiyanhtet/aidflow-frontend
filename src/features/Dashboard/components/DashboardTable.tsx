import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Button,
  Input,
  Label,
  Table,
  TextField,
  type SortDescriptor,
} from "@heroui/react";
import { LuChevronLeft, LuChevronRight, LuPlus } from "react-icons/lu";
import useDistributions, { type Distribution } from "../hooks/useDistributions";
import EmptyState from "@/components/EmptyState";

const columns = [
  { id: "township", label: "Township" },
  { id: "aidType", label: "Aid type" },
  { id: "quantity", label: "Quantity" },
  { id: "date", label: "Distribution date" },
];
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function DistributionRows({
  distributions,
  sortDescriptor,
  onSortChange,
}: {
  distributions: Distribution[];
  sortDescriptor?: SortDescriptor;
  onSortChange?: (sort: SortDescriptor) => void;
}) {
  return (
    <Table variant="secondary">
      <Table.ScrollContainer>
        <Table.Content
          aria-label="Aid distribution records"
          sortDescriptor={sortDescriptor}
          onSortChange={onSortChange}
        >
          <Table.Header>
            {columns.map(({ id, label }, index) => (
              <Table.Column
                id={id}
                key={id}
                isRowHeader={index === 0}
                allowsSorting={Boolean(onSortChange)}
              >
                {({ sortDirection }) =>
                  onSortChange ? (
                    <Table.SortableColumnHeader sortDirection={sortDirection}>
                      {label}
                    </Table.SortableColumnHeader>
                  ) : (
                    label
                  )
                }
              </Table.Column>
            ))}
          </Table.Header>
          <Table.Body items={distributions}>
            {(record) => (
              <Table.Row id={record.id}>
                <Table.Cell>{record.township}</Table.Cell>
                <Table.Cell>
                  <span className="aid-chip">{record.aidType}</span>
                </Table.Cell>
                <Table.Cell>
                  <span className="table-quantity">
                    {record.quantity.toLocaleString()}
                  </span>
                </Table.Cell>
                <Table.Cell>
                  {dateFormat.format(new Date(record.date))}
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}

export default function DashboardTable() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortDescriptor>({
    column: "date",
    direction: "descending",
  });
  const limit = 10;
  const { distributions, total, loading, error, reload } = useDistributions({
    page,
    limit,
    search,
    sortBy: String(sort.column),
    order: sort.direction === "ascending" ? "asc" : "desc",
  });
  const pages = Math.max(1, Math.ceil(total / limit));
  return (
    <section className="panel" aria-label="Distribution records">
      <div className="table-toolbar">
        <TextField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          type="search"
        >
          <Label>Search records</Label>
          <Input placeholder="Search by township or aid type…" />
        </TextField>
        <span className="result-count" aria-live="polite">
          {loading
            ? "Loading records…"
            : `${total.toLocaleString()} ${total === 1 ? "record" : "records"}`}
        </span>
      </div>
      {loading ? (
        <div className="loading-state" role="status">
          Loading your distribution records…
        </div>
      ) : error ? (
        <div className="empty-state">
          <div className="notice error" role="alert">
            We couldn’t load your records. Check your connection and try again.
          </div>
          <Button variant="outline" onPress={reload}>
            Try again
          </Button>
        </div>
      ) : distributions.length ? (
        <DistributionRows
          distributions={distributions}
          sortDescriptor={sort}
          onSortChange={(value) => {
            setSort(value);
            setPage(1);
          }}
        />
      ) : (
        <EmptyState
          title={
            search
              ? "No matching records"
              : "Your first distribution starts here"
          }
          description={
            search
              ? "Try another township or aid type, or clear your search to see all records."
              : "Add a distribution or import an Excel file to start building a clear record of your work."
          }
          action={
            search ? (
              <Button variant="outline" onPress={() => setSearch("")}>
                Clear search
              </Button>
            ) : (
              <Link
                className="button button--primary"
                to="/dashboard/create-record"
              >
                <LuPlus /> Add distribution
              </Link>
            )
          }
        />
      )}
      {!error && !loading && total > 0 && (
        <footer className="table__footer">
          <span>
            Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of{" "}
            {total.toLocaleString()} records
          </span>
          <div className="pagination-controls">
            <Button
              isIconOnly
              variant="outline"
              size="sm"
              aria-label="Previous page"
              isDisabled={page <= 1}
              onPress={() => setPage((value) => value - 1)}
            >
              <LuChevronLeft />
            </Button>
            <span>
              Page {page} of {pages}
            </span>
            <Button
              isIconOnly
              variant="outline"
              size="sm"
              aria-label="Next page"
              isDisabled={page >= pages}
              onPress={() => setPage((value) => value + 1)}
            >
              <LuChevronRight />
            </Button>
          </div>
        </footer>
      )}
    </section>
  );
}
