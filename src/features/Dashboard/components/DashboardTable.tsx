import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Pagination,
  Input,
  Select,
  SelectItem,
} from "@heroui/react";
import { useState } from "react";
import useDistributions from "../hooks/useDistributions";
import { FaSort, FaSortDown, FaSortUp } from "react-icons/fa";

const DashboardTable = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const [sortBy, setSortBy] = useState("date");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  const [limit] = useState(10); 

  const { distributions, total, loading, error } = useDistributions({
    page,
    limit,
    search,
    sortBy,
    order,
  });


  const handleSort = (column: string) => {
    if (sortBy === column) {
      setOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setOrder("asc");
    }
  };

  
  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-4 space-y-4">

      <div className="flex justify-between items-center">
      
        <Input

          placeholder="Search by township and aid type"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1); 
          }}
          className="sm:w-full md:w-1/2 lg:w-1/3 shadow-sm rounded-md"

        />

      </div>

      {loading && <p className="text-center">Loading data...</p>}

      {error && <p className="text-center text-red-500">Error: {error}</p>}

      {!loading && !error && (
        <>
          <Table aria-label="Aid Distribution Table" className="w-full">
          <TableHeader>
              <TableColumn>No</TableColumn>

              <TableColumn>
                <div onClick={() => handleSort("township")} className="inline-flex items-center gap-1 cursor-pointer">
                  Township
                  {sortBy === "township" ? (
                    order === "asc" ? <FaSortUp /> : <FaSortDown />
                  ) : (
                    <FaSort className="text-gray-400" />
                  )}
                </div>
              </TableColumn>

            <TableColumn>
              <div onClick={() => handleSort("aidType")} className="inline-flex items-center gap-1 cursor-pointer">
                Aid Type
                {sortBy === "aidType" ? (
                  order === "asc" ? <FaSortUp /> : <FaSortDown />
                ) : (
                  <FaSort className="text-gray-400" />
                )}
              </div>
            </TableColumn>

            <TableColumn>
              <div onClick={() => handleSort("quantity")} className="inline-flex items-center gap-1 cursor-pointer">
                Quantity
                {sortBy === "quantity" ? (
                  order === "asc" ? <FaSortUp /> : <FaSortDown />
                ) : (
                  <FaSort className="text-gray-400" />
                )}
              </div>
            </TableColumn>

          <TableColumn>
            <div onClick={() => handleSort("date")} className="inline-flex items-center gap-1 cursor-pointer">
              Created at
              {sortBy === "date" ? (
                order === "asc" ? <FaSortUp /> : <FaSortDown />
              ) : (
                <FaSort className="text-gray-400" />
              )}
            </div>
          </TableColumn>
      </TableHeader>

            <TableBody>
              {distributions.map((dist, index) => (
                <TableRow key={dist.id}>
                  <TableCell>{(page - 1) * limit + index + 1}</TableCell>
                  <TableCell>{dist.township}</TableCell>
                  <TableCell>{dist.aidType}</TableCell>
                  <TableCell>{dist.quantity}</TableCell>
                  <TableCell>{new Date(dist.date).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="flex justify-center mt-4">
            <Pagination
              page={page}
              total={totalPages}
              onChange={(newPage) => setPage(newPage)}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardTable;
