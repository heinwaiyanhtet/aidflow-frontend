import {Table, TableHeader, TableColumn, TableBody, TableRow, TableCell} from "@heroui/react";


const DashboardTable = ({ posts, loading, refetch, handleSort, page, limit }) => {

  return (

    <div>
            <Table aria-label="Example static collection table">
              <TableHeader>
                  <TableColumn>Township</TableColumn>
                  <TableColumn>Aid Type</TableColumn>
                  <TableColumn>Quantity</TableColumn>
                  <TableColumn>Date</TableColumn>
              </TableHeader>
            <TableBody>
                <TableRow key="1">
                  <TableCell>Tony Reichert</TableCell>
                  <TableCell>CEO</TableCell>
                  <TableCell>Active</TableCell>
                  <TableCell>Active</TableCell>
                </TableRow>
                <TableRow key="2">
                  <TableCell>Zoey Lang</TableCell>
                  <TableCell>Technical Lead</TableCell>
                  <TableCell>Paused</TableCell>
                  <TableCell>Paused</TableCell>
                </TableRow>
                <TableRow key="3">
                  <TableCell>Jane Fisher</TableCell>
                  <TableCell>Senior Developer</TableCell>
                  <TableCell>Active</TableCell>
                  <TableCell>Active</TableCell>
                </TableRow>
                <TableRow key="4">
                  <TableCell>William Howard</TableCell>
                  <TableCell>Community Manager</TableCell>
                  <TableCell>Vacation</TableCell>
                  <TableCell>Vacation</TableCell>
                </TableRow>
              </TableBody>
          </Table>
    </div>

  );
};

export default DashboardTable;
