import { createBrowserRouter } from "react-router-dom";
// import NotFoundPage from "./components/NotFoundPage";
import dashboardRoute from "./routes/dashboard"; 

const router = createBrowserRouter([
  {
    path: "/",
    // errorElement: <NotFoundPage />,
    children: [
      ...dashboardRoute,
    ],
  },
]);

export default router;