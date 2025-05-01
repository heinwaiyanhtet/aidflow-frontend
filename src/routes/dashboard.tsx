import AddRecordPage from "@/features/Dashboard/pages/AddRecordPage";
import DashboardPage from "../features/Dashboard/pages/DashboardPage";
import RecordList from "@/features/Dashboard/pages/RecordListPage";


const dashboardRoute = [

    {
        path: "dashboard",
        element: <DashboardPage />,
    },
    {
        path: "dashboard/create-record",
        element: <AddRecordPage />,
    },
    {
        path: "dashboard/record-list",
        element: <RecordList />,
    }
    
];

export default dashboardRoute