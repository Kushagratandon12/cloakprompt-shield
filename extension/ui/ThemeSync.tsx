import { useEffect } from "react";
import type { AppearanceMode } from "@cloakprompt/shared";
import { applyAppearanceMode, subscribeToAppearanceSettings, watchSystemTheme } from "./theme";

export function ThemeSync({ appearance }: { appearance: AppearanceMode }) {
  useEffect(() => {
    applyAppearanceMode(appearance);
    const stopSystem = watchSystemTheme(appearance);
    const stopStorage = subscribeToAppearanceSettings((mode) => {
      applyAppearanceMode(mode, true);
    });
    return () => {
      stopSystem();
      stopStorage();
    };
  }, [appearance]);

  return null;
}