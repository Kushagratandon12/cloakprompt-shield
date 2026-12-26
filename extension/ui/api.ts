import type { ActivityEvent, ProtectionStats, UserSettings } from "@cloakprompt/shared";
import type { ExtensionMessage, MessageResponse } from "@cloakprompt/shared";

function send<T extends ExtensionMessage>(message: T): Promise<MessageResponse> {
  return chrome.runtime.sendMessage(message);
}

export async function fetchSettings(): Promise<UserSettings> {
  const res = await send({ type: "GET_SETTINGS" });
  if (!res.ok) throw new Error(res.error);
  if (!res.settings) throw new Error("Empty response");
  return res.settings;
}

export async function updateSettings(partial: Partial<UserSettings>): Promise<UserSettings> {
  const res = await send({ type: "UPDATE_SETTINGS", partial });
  if (!res.ok) throw new Error(res.error);
  if (!res.settings) throw new Error("Empty response");
  return res.settings;
}

export async function fetchStats(): Promise<ProtectionStats> {
  const res = await send({ type: "GET_STATS" });
  if (!res.ok) throw new Error(res.error);
  if (!res.stats) throw new Error("Empty response");
  return res.stats;
}

export async function fetchActivity(limit = 20): Promise<ActivityEvent[]> {
  const res = await send({ type: "GET_RECENT_ACTIVITY", limit });
  if (!res.ok) throw new Error(res.error);
  if (!res.activity) throw new Error("Empty response");
  return res.activity;
}

export async function clearActivityHistory(): Promise<void> {
  const res = await send({ type: "CLEAR_ACTIVITY" });
  if (!res.ok) throw new Error(res.error);
}

export async function estimateLocalStorageBytes(): Promise<number> {
  return new Promise((resolve) => {
    chrome.storage.local.getBytesInUse(null, (bytes) => resolve(bytes ?? 0));
  });
}

export function downloadSettingsJson(settings: UserSettings): void {
  const blob = new Blob([JSON.stringify(settings, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "cloakprompt-shield-settings.json";
  a.click();
  URL.revokeObjectURL(url);
}