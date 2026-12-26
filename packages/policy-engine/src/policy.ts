import {
  PROTECTED_PLATFORM_HOSTS,
  type EditionTier,
  type PlatformId,
  type PolicyContext,
  type UserSettings,
} from "@cloakprompt/shared";

export const CURRENT_TIER: EditionTier = "community";

export function detectPlatform(hostname: string): PlatformId | null {
  const host = hostname.toLowerCase();
  for (const [platform, hosts] of Object.entries(PROTECTED_PLATFORM_HOSTS) as [
    PlatformId,
    string[],
  ][]) {
    if (hosts.some((h) => host === h || host.endsWith(`.${h}`))) {
      return platform;
    }
  }
  return null;
}

export function isProtectionActiveForHost(
  hostname: string,
  settings: UserSettings,
): { active: boolean; platform: PlatformId | null; reason?: string } {
  if (!settings.protectionEnabled) {
    return { active: false, platform: null, reason: "Protection disabled in settings." };
  }
  const platform = detectPlatform(hostname);
  if (!platform) {
    return { active: false, platform: null, reason: "Host is not a supported AI platform." };
  }
  if (!settings.platforms[platform]) {
    return { active: false, platform, reason: `${platform} protection is disabled.` };
  }
  return { active: true, platform };
}

export function featureEnabled(
  feature: "custom_rules" | "advanced_detection" | "document_protection" | "team_policies",
  tier: EditionTier = CURRENT_TIER,
): boolean {
  switch (feature) {
    case "custom_rules":
      return tier === "pro" || tier === "enterprise" || tier === "community";
    case "advanced_detection":
      return tier === "pro" || tier === "enterprise";
    case "document_protection":
      return tier === "pro" || tier === "enterprise";
    case "team_policies":
      return tier === "enterprise";
    default:
      return false;
  }
}

export function createPolicyContext(settings: UserSettings): PolicyContext {
  return { tier: CURRENT_TIER, settings };
}

/** Document upload pipeline hook (architecture only — no file parsing in MVP). */
export interface DocumentProtectionAdapter {
  supportedMimeTypes: string[];
  scanLocally(file: Blob): Promise<{ blocked: boolean; reason?: string }>;
}

export const documentProtectionStub: DocumentProtectionAdapter = {
  supportedMimeTypes: [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "text/x-python",
  ],
  async scanLocally() {
    return {
      blocked: false,
      reason: "Document scanning is not enabled in Community MVP; text prompts only.",
    };
  },
};