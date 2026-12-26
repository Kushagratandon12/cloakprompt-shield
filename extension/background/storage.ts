import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  DEFAULT_STATS,
  type ActivityEvent,
  type ProtectionStats,
  type RedactionResult,
  type UserSettings,
} from "@cloakprompt/shared";
import { ext } from "../lib/extension-api";

const SETTINGS_KEY = "cps_settings";
const STATS_KEY = "cps_stats";
const ACTIVITY_KEY = "cps_activity";

type MappingStore = Record<string, RedactionResult>;

const tabMappings = new Map<number, MappingStore>();

export async function loadSettings(): Promise<UserSettings> {
  const stored = await ext.storage.local.get(SETTINGS_KEY);
  const value = stored[SETTINGS_KEY] as UserSettings | undefined;
  return {
    ...DEFAULT_SETTINGS,
    ...value,
    profile: { ...DEFAULT_PROFILE, ...value?.profile },
  };
}

export async function saveSettings(partial: Partial<UserSettings>): Promise<UserSettings> {
  const current = await loadSettings();
  const next: UserSettings = {
    ...current,
    ...partial,
    profile: { ...current.profile, ...partial.profile },
  };
  await ext.storage.local.set({ [SETTINGS_KEY]: next });
  return next;
}

export async function loadStats(): Promise<ProtectionStats> {
  const stored = await ext.storage.local.get(STATS_KEY);
  return { ...DEFAULT_STATS, ...(stored[STATS_KEY] as ProtectionStats | undefined) };
}

export async function bumpStats(delta: Partial<ProtectionStats>): Promise<ProtectionStats> {
  const current = await loadStats();
  const next: ProtectionStats = {
    entitiesDetected: current.entitiesDetected + (delta.entitiesDetected ?? 0),
    redactionsPerformed: current.redactionsPerformed + (delta.redactionsPerformed ?? 0),
    submissionsProtected: current.submissionsProtected + (delta.submissionsProtected ?? 0),
    lastEventAt: delta.lastEventAt ?? current.lastEventAt,
  };
  await ext.storage.local.set({ [STATS_KEY]: next });
  return next;
}

export async function appendActivity(events: ActivityEvent[]): Promise<ActivityEvent[]> {
  const stored = await ext.storage.local.get(ACTIVITY_KEY);
  const existing = (stored[ACTIVITY_KEY] as ActivityEvent[] | undefined) ?? [];
  const trimmed = [...events, ...existing].slice(0, 100);
  await ext.storage.local.set({ [ACTIVITY_KEY]: trimmed });
  return trimmed;
}

export async function getRecentActivity(limit = 20): Promise<ActivityEvent[]> {
  const stored = await ext.storage.local.get(ACTIVITY_KEY);
  const existing = (stored[ACTIVITY_KEY] as ActivityEvent[] | undefined) ?? [];
  return existing.slice(0, limit);
}

export async function clearActivity(): Promise<void> {
  await ext.storage.local.set({ [ACTIVITY_KEY]: [] });
}

export function storeMapping(tabId: number, mappingId: string, payload: RedactionResult): void {
  const store = tabMappings.get(tabId) ?? {};
  store[mappingId] = payload;
  tabMappings.set(tabId, store);
}

export function getMapping(tabId: number, mappingId: string): RedactionResult | null {
  return tabMappings.get(tabId)?.[mappingId] ?? null;
}

export function clearMapping(tabId: number, mappingId?: string): void {
  if (!tabMappings.has(tabId)) return;
  if (!mappingId) {
    tabMappings.delete(tabId);
    return;
  }
  const store = tabMappings.get(tabId)!;
  delete store[mappingId];
  tabMappings.set(tabId, store);
}

ext.tabs.onRemoved.addListener((tabId) => {
  tabMappings.delete(tabId);
});