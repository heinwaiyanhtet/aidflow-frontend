import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from "@heroui/react";
import useDistributions from "../hooks/useDistributions";

const DashboardTable = () => {
  const { distributions, loading, error } = useDistributions();

  if (loading) {
    return <p className="text-center mt-4">Loading data...</p>;
  }

  if (error) {
    return <p className="text-center text-red-500 mt-4">Error: {error}</p>;
  }

  // const totalQuantity = distributions.reduce((sum, item) => sum + item.quantity, 0);

  // const uniqueTownships = new Set(distributions.map((item) => item.township));

  return (
    <div>


      {/* <div className="bg-white shadow-md rounded-md p-4 mb-6 border">
        <h2 className="text-lg font-semibold mb-2">📊 Aid Summary</h2>
        <p>Total Items Distributed: <span className="font-bold">{totalQuantity}</span></p>
        <p>Total Townships Covered: <span className="font-bold">{uniqueTownships.size}</span></p>
      </div> */}

      <div className="mt-4"> 
        <Table aria-label="Aid Distribution Table" className="w-full">
          <TableHeader>
            <TableColumn>No</TableColumn>
            <TableColumn>Township</TableColumn>
            <TableColumn>Aid Type</TableColumn>
            <TableColumn>Quantity</TableColumn>
            <TableColumn>Date</TableColumn>
          </TableHeader>
          <TableBody>
            {distributions.map((dist, index) => (
              <TableRow key={dist.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{dist.township}</TableCell>
                <TableCell>{dist.aidType}</TableCell>
                <TableCell>{dist.quantity}</TableCell>
                <TableCell>{new Date(dist.date).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>

  );
  
};

export default DashboardTable;
