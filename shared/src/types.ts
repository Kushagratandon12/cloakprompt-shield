export type DetectionCategory =
  | "PII"
  | "USER_CREDENTIALS"
  | "AWS_CREDENTIALS"
  | "DATABASE_CREDENTIALS"
  | "API_KEYS"
  | "TOKENS"
  | "KUBERNETES_CONFIG"
  | "BASE64_SECRETS"
  | "CI_CD_CONFIGS"
  | "SSH_KEYS"
  | "CLOUD_KEYS"
  | "DEVOPS_CONFIGS"
  | "GENERAL_SECRETS"
  | "CUSTOM";

export type PlatformId = "chatgpt" | "gemini" | "claude";

export type ApprovalMode = "manual" | "automatic";

export interface DetectionRule {
  name: string;
  category: DetectionCategory;
  regex: string;
  /** Short tag used in numbered placeholders, e.g. EMAIL → [EMAIL_1] */
  placeholderPrefix: string;
  enabled?: boolean;
  description?: string;
}

export interface DetectedEntity {
  id: string;
  ruleName: string;
  category: DetectionCategory;
  placeholderPrefix: string;
  start: number;
  end: number;
  value: string;
  placeholder: string;
  excluded: boolean;
}

export interface RedactionResult {
  originalText: string;
  redactedText: string;
  entities: DetectedEntity[];
  mappingId: string;
}

export interface PlaceholderMapping {
  placeholder: string;
  originalValue: string;
  category: DetectionCategory;
  createdAt: number;
}

export interface ConversationMapping {
  id: string;
  tabId: number;
  platform: PlatformId;
  placeholders: Record<string, PlaceholderMapping>;
  expiresAt: number;
}

export type CustomRuleAction = "redact" | "warn";

export interface CustomUserRule {
  id: string;
  name: string;
  regex: string;
  placeholderPrefix: string;
  enabled: boolean;
  action?: CustomRuleAction;
}

/** Extension UI theme (popup, options, side panel). */
export type AppearanceMode = "dark" | "light" | "system";

export interface UserProfile {
  displayName: string;
  email: string;
  organization: string;
  /** Optional context for your team / use case (stored locally only). */
  role: string;
}

export type ActivityAction = "auto-redacted" | "manual-review" | "restored";

export interface UserSettings {
  protectionEnabled: boolean;
  approvalMode: ApprovalMode;
  enabledCategories: DetectionCategory[];
  customRules: CustomUserRule[];
  sensitiveKeywords: string[];
  protectedDomains: string[];
  retentionHours: number;
  clearActivityOnTtl: boolean;
  platforms: Record<PlatformId, boolean>;
  maskValuesInReview: boolean;
  appearance: AppearanceMode;
  profile: UserProfile;
}

export interface ActivityEvent {
  id: string;
  timestamp: number;
  platform: PlatformId;
  category: DetectionCategory;
  placeholder: string;
  entityCount: number;
  action?: ActivityAction;
}

export interface ProtectionStats {
  entitiesDetected: number;
  redactionsPerformed: number;
  submissionsProtected: number;
  lastEventAt: number | null;
}

export type EditionTier = "community" | "pro" | "enterprise";

export interface PolicyContext {
  tier: EditionTier;
  settings: UserSettings;
}

/** Future hook for local ML/NER models */
export interface DetectionModel {
  id: string;
  detect(text: string): Promise<DetectedEntity[]>;
}