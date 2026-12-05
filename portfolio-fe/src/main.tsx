import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { getPagePath } from "./site";
import type { PortfolioData } from "./types";

const root = document.getElementById("root")!;
const snapshot = document.getElementById("portfolio-snapshot")?.textContent;
const initialData = snapshot ? JSON.parse(snapshot) as PortfolioData : undefined;
const app = (
  <StrictMode>
    <App path={getPagePath(window.location.pathname) ?? "/"} initialData={initialData} />
  </StrictMode>
);

if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
