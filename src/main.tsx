import ReactDOM from "react-dom/client";
import {  RouterProvider } from "react-router-dom";
import "@/styles/globals.css";
import { HeroUIProvider } from "@heroui/react";
import router from "./router";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <HeroUIProvider>
      <RouterProvider router={router} />
  </HeroUIProvider>
);
