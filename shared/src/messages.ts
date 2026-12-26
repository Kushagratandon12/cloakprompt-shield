import type {
  ActivityEvent,
  ProtectionStats,
  RedactionResult,
  UserSettings,
} from "./types";

export type MessageType =
  | "GET_SETTINGS"
  | "UPDATE_SETTINGS"
  | "GET_STATS"
  | "RECORD_ACTIVITY"
  | "GET_RECENT_ACTIVITY"
  | "STORE_MAPPING"
  | "GET_MAPPING"
  | "CLEAR_MAPPING"
  | "PING"
  | "CLEAR_ACTIVITY";

export interface BaseMessage {
  type: MessageType;
}

export interface GetSettingsMessage extends BaseMessage {
  type: "GET_SETTINGS";
}

export interface UpdateSettingsMessage extends BaseMessage {
  type: "UPDATE_SETTINGS";
  partial: Partial<UserSettings>;
}

export interface GetStatsMessage extends BaseMessage {
  type: "GET_STATS";
}

export interface RecordActivityMessage extends BaseMessage {
  type: "RECORD_ACTIVITY";
  events: ActivityEvent[];
  statsDelta?: Partial<ProtectionStats>;
}

export interface GetRecentActivityMessage extends BaseMessage {
  type: "GET_RECENT_ACTIVITY";
  limit?: number;
}

export interface StoreMappingMessage extends BaseMessage {
  type: "STORE_MAPPING";
  tabId: number;
  mappingId: string;
  /** Encrypted or opaque payload — background stores counts only in activity */
  payload: RedactionResult;
}

export interface GetMappingMessage extends BaseMessage {
  type: "GET_MAPPING";
  tabId: number;
  mappingId: string;
}

export interface ClearMappingMessage extends BaseMessage {
  type: "CLEAR_MAPPING";
  tabId: number;
  mappingId?: string;
}

export interface PingMessage extends BaseMessage {
  type: "PING";
}

export interface ClearActivityMessage extends BaseMessage {
  type: "CLEAR_ACTIVITY";
}

export type ExtensionMessage =
  | GetSettingsMessage
  | UpdateSettingsMessage
  | GetStatsMessage
  | RecordActivityMessage
  | GetRecentActivityMessage
  | StoreMappingMessage
  | GetMappingMessage
  | ClearMappingMessage
  | PingMessage
  | ClearActivityMessage;

export type MessageResponse =
  | { ok: true; settings?: UserSettings; stats?: ProtectionStats; activity?: ActivityEvent[]; mapping?: RedactionResult | null }
  | { ok: false; error: string };

const MESSAGE_TYPES = new Set<MessageType>([
  "GET_SETTINGS",
  "UPDATE_SETTINGS",
  "GET_STATS",
  "RECORD_ACTIVITY",
  "GET_RECENT_ACTIVITY",
  "STORE_MAPPING",
  "GET_MAPPING",
  "CLEAR_MAPPING",
  "PING",
  "CLEAR_ACTIVITY",
]);

export function isExtensionMessage(value: unknown): value is ExtensionMessage {
  if (!value || typeof value !== "object") return false;
  const type = (value as { type?: unknown }).type;
  return typeof type === "string" && MESSAGE_TYPES.has(type as MessageType);
}