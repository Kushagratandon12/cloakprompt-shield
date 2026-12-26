import { DEFAULT_SETTINGS, type UserSettings } from "@cloakprompt/shared";
import { sendToBackground } from "./messaging";

const SETTINGS_STORAGE_KEY = "cps_settings";

let cached: UserSettings = { ...DEFAULT_SETTINGS };
let initialized = false;

export function getCachedSettings(): UserSettings {
  return cached;
}

export async function initSettingsCache(): Promise<void> {
  if (initialized) return;
  initialized = true;
  try {
    const res = await sendToBackground({ type: "GET_SETTINGS" });
    if (res.ok && res.settings) cached = res.settings;
  } catch {
    cached = { ...DEFAULT_SETTINGS };
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[SETTINGS_STORAGE_KEY]) return;
    const next = changes[SETTINGS_STORAGE_KEY].newValue as UserSettings | undefined;
    if (next) {
      cached = { ...DEFAULT_SETTINGS, ...next, profile: { ...DEFAULT_SETTINGS.profile, ...next.profile } };
    }
  });
}