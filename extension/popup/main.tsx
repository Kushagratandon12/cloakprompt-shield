import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../ui/styles.css";
import { bootstrapThemeFromCache } from "../ui/theme";
import { PopupApp } from "./PopupApp";

bootstrapThemeFromCache();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PopupApp />
  </StrictMode>,
);