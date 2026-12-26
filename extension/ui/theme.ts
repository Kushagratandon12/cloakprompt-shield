import type { AppearanceMode } from "@cloakprompt/shared";
import { ext } from "../lib/extension-api";

const SETTINGS_KEY = "cps_settings";
const CACHE_KEY = "cps_appearance_mode";

export type ResolvedTheme = "dark" | "light";

export function resolveTheme(mode: AppearanceMode): ResolvedTheme {
  if (mode === "dark") return "dark";
  if (mode === "light") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

let transitionTimer: number | undefined;

export function applyResolvedTheme(resolved: ResolvedTheme, animate = false): void {
  const root = document.documentElement;
  if (root.dataset.theme === resolved) return;
  if (animate && root.dataset.theme) {
    root.classList.add("cps-theme-transition");
    window.clearTimeout(transitionTimer);
    transitionTimer = window.setTimeout(() => root.classList.remove("cps-theme-transition"), 260);
  }
  root.dataset.theme = resolved;
  root.style.colorScheme = resolved;
}

export function applyAppearanceMode(mode: AppearanceMode, animate = false): ResolvedTheme {
  try {
    localStorage.setItem(CACHE_KEY, mode);
  } catch {
    /* private mode */
  }
  const resolved = resolveTheme(mode);
  applyResolvedTheme(resolved, animate);
  return resolved;
}

/** Synchronous flash-free boot from last known preference. */
export function bootstrapThemeFromCache(): void {
  try {
    const cached = localStorage.getItem(CACHE_KEY) as AppearanceMode | null;
    if (cached === "dark" || cached === "light" || cached === "system") {
      applyAppearanceMode(cached);
      return;
    }
  } catch {
    /* ignore */
  }
  applyResolvedTheme(resolveTheme("system"));
}

export function watchSystemTheme(mode: AppearanceMode): () => void {
  if (mode !== "system") return () => undefined;
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const handler = () => applyResolvedTheme(resolveTheme("system"), true);
  mq.addEventListener("change", handler);
  return () => mq.removeEventListener("change", handler);
}

export function subscribeToAppearanceSettings(onMode: (mode: AppearanceMode) => void): () => void {
  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    area: string,
  ) => {
    if (area !== "local" || !changes[SETTINGS_KEY]) return;
    const next = changes[SETTINGS_KEY].newValue as { appearance?: AppearanceMode } | undefined;
    const mode = next?.appearance;
    if (mode === "dark" || mode === "light" || mode === "system") {
      onMode(mode);
    }
  };
  ext.storage.onChanged.addListener(listener);
  return () => ext.storage.onChanged.removeListener(listener);
}
