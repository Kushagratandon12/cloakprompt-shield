import type { DetectionCategory, PlatformId, UserProfile, UserSettings } from "./types";

export const MAX_PROMPT_BYTES = 512_000;

export const DEFAULT_RETENTION_HOURS = 24;

export const REGEX_EXECUTION_BUDGET_MS = 50;

export const EXTENSION_NAME = "CloakPrompt Shield";

export const PROTECTED_PLATFORM_HOSTS: Record<PlatformId, string[]> = {
  chatgpt: ["chatgpt.com", "chat.openai.com"],
  gemini: ["gemini.google.com"],
  claude: ["claude.ai"],
};

export const ALL_CATEGORIES: DetectionCategory[] = [
  "PII",
  "USER_CREDENTIALS",
  "AWS_CREDENTIALS",
  "DATABASE_CREDENTIALS",
  "API_KEYS",
  "TOKENS",
  "KUBERNETES_CONFIG",
  "BASE64_SECRETS",
  "CI_CD_CONFIGS",
  "SSH_KEYS",
  "CLOUD_KEYS",
  "DEVOPS_CONFIGS",
  "GENERAL_SECRETS",
  "CUSTOM",
];

export const DEFAULT_PROFILE: UserProfile = {
  displayName: "",
  email: "",
  organization: "",
  role: "",
};

export const DEFAULT_SETTINGS: UserSettings = {
  protectionEnabled: true,
  approvalMode: "manual",
  enabledCategories: ALL_CATEGORIES.filter((c) => c !== "CUSTOM"),
  customRules: [],
  sensitiveKeywords: [],
  protectedDomains: [],
  retentionHours: DEFAULT_RETENTION_HOURS,
  clearActivityOnTtl: true,
  platforms: {
    chatgpt: true,
    gemini: true,
    claude: false,
  },
  maskValuesInReview: true,
  appearance: "system",
  profile: { ...DEFAULT_PROFILE },
};

export const DEFAULT_STATS = {
  entitiesDetected: 0,
  redactionsPerformed: 0,
  submissionsProtected: 0,
  lastEventAt: null as number | null,
};