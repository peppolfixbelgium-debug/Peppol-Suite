import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";
import "./styles.css";

const router = getRouter();
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode><RouterProvider router={router} /></React.StrictMode>,
);

// Remove the boot shell (index.html) once React has painted its first
// frame, so the prerendered SEO copy never flashes before the app.
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    (window as unknown as { __peppolBooted?: boolean }).__peppolBooted = true;
    const boot = document.getElementById("boot-shell");
    if (!boot) return;
    boot.classList.add("boot-done");
    setTimeout(() => boot.remove(), 220);
  });
});
