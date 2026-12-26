import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../ui/styles.css";
import { bootstrapThemeFromCache } from "../ui/theme";
import { OptionsApp } from "./OptionsApp";

bootstrapThemeFromCache();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <OptionsApp />
  </StrictMode>,
);