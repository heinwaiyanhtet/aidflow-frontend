import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import router from "./router.jsx";
import {HeroUIProvider} from "@heroui/react";
import "./index.css";


createRoot(document.getElementById("root")).render(
    <HeroUIProvider>
      <RouterProvider router={router} />
  </HeroUIProvider>
  
);
