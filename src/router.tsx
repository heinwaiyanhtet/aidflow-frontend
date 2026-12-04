import { createBrowserRouter, Navigate } from "react-router-dom";
// import NotFoundPage from "./components/NotFoundPage";
import dashboardRoute from "./routes/dashboard";
import App from "./App";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      ...dashboardRoute,
      { path: "*", element: <Navigate to="/dashboard" replace /> },
    ],
  },
]);

export default router;
