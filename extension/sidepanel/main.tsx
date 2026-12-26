import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../ui/styles.css";
import { bootstrapThemeFromCache } from "../ui/theme";
import { SidepanelApp } from "./SidepanelApp";

bootstrapThemeFromCache();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SidepanelApp />
  </StrictMode>,
);