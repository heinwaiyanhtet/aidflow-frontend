import DashboardPage from "../features/Dashboard/pages/DashboardPage";
import AddRecordPage from "../features/Dashboard/pages/AddRecordPage";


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