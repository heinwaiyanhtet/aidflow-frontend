import AddRecordPage from "@/features/Dashboard/pages/AddRecordPage";
import DashboardPage from "../features/Dashboard/pages/DashboardPage";


const dashboardRoute = [

    {
        path: "dashboard",
        element: <DashboardPage />,
    },
    {
        path: "dashboard/create-record",
        element: <AddRecordPage />,
    }
    
];

export default dashboardRoute