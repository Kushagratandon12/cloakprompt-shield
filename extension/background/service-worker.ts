import { isExtensionMessage, type ExtensionMessage, type MessageResponse } from "@cloakprompt/shared";
import { ext } from "../lib/extension-api";
import {
  appendActivity,
  bumpStats,
  clearActivity,
  clearMapping,
  getMapping,
  getRecentActivity,
  loadSettings,
  loadStats,
  saveSettings,
  storeMapping,
} from "./storage";

async function handleMessage(
  message: ExtensionMessage,
  sender: chrome.runtime.MessageSender, // Chromium + Firefox typings
): Promise<MessageResponse> {
  switch (message.type) {
    case "PING":
      return { ok: true };
    case "GET_SETTINGS": {
      const settings = await loadSettings();
      return { ok: true, settings };
    }
    case "UPDATE_SETTINGS": {
      const settings = await saveSettings(message.partial);
      return { ok: true, settings };
    }
    case "GET_STATS": {
      const stats = await loadStats();
      return { ok: true, stats };
    }
    case "RECORD_ACTIVITY": {
      const activity = await appendActivity(message.events);
      if (message.statsDelta) {
        await bumpStats(message.statsDelta);
      }
      return { ok: true, activity };
    }
    case "GET_RECENT_ACTIVITY": {
      const activity = await getRecentActivity(message.limit ?? 20);
      return { ok: true, activity };
    }
    case "STORE_MAPPING": {
      const tabId =
        message.tabId > 0 ? message.tabId : (sender.tab?.id ?? message.tabId);
      storeMapping(tabId, message.mappingId, message.payload);
      return { ok: true };
    }
    case "GET_MAPPING": {
      const mapping = getMapping(message.tabId, message.mappingId);
      return { ok: true, mapping };
    }
    case "CLEAR_MAPPING": {
      clearMapping(message.tabId, message.mappingId);
      return { ok: true };
    }
    case "CLEAR_ACTIVITY": {
      await clearActivity();
      return { ok: true, activity: [] };
    }
    default:
      return { ok: false, error: "Unknown message type." };
  }
}

ext.runtime.onMessage.addListener((raw, sender, sendResponse) => {
  if (!isExtensionMessage(raw)) {
    sendResponse({ ok: false, error: "Invalid message envelope." } satisfies MessageResponse);
    return false;
  }
  handleMessage(raw, sender)
    .then((response) => sendResponse(response))
    .catch((err: unknown) => {
      const error = err instanceof Error ? err.message : "Internal error.";
      sendResponse({ ok: false, error } satisfies MessageResponse);
    });
  return true;
});

if (ext.sidePanel?.setPanelBehavior) {
  void ext.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: false })
    .catch(() => {
      /* Optional: Chromium side panel API */
    });
}