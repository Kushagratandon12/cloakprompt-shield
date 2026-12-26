import { detectPlatform } from "@cloakprompt/policy-engine";
import { chatgptAdapter } from "./chatgpt";
import { geminiAdapter } from "./gemini";
import type { PlatformAdapter } from "./types";

const ADAPTERS: PlatformAdapter[] = [chatgptAdapter, geminiAdapter];

export function getActiveAdapter(hostname = window.location.hostname): PlatformAdapter | null {
  const platform = detectPlatform(hostname);
  if (!platform) return null;
  return ADAPTERS.find((a) => a.id === platform) ?? null;
}