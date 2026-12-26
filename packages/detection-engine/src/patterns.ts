import type { DetectionRule } from "@cloakprompt/shared";

/**
 * Ported from cloakprompt-cli `config/regex_cleanup.yaml`.
 * Placeholders use numbered tokens at redaction time ([EMAIL_1], not static tags).
 */
export const BUILTIN_RULES: DetectionRule[] = [
  // USER_CREDENTIALS
  {
    name: "username",
    category: "USER_CREDENTIALS",
    placeholderPrefix: "USERNAME",
    regex: String.raw`\b(user(name)?|login|uid)\s*[:=]\s*[A-Za-z0-9._-]{3,30}\b`,
  },
  {
    name: "password_natural_language",
    category: "USER_CREDENTIALS",
    placeholderPrefix: "PASSWORD",
    regex: String.raw`(?i)\bpassword\s+is\s*["']?[A-Za-z0-9!@#$%^&*()_+=-]{6,50}["']?`,
  },
  {
    name: "password_key_value",
    category: "USER_CREDENTIALS",
    placeholderPrefix: "PASSWORD",
    regex: String.raw`(?i)\bpass(?:word)?\s*[:=]\s*["']?[A-Za-z0-9!@#$%^&*()_+=-]{6,50}["']?`,
  },
  // AWS
  {
    name: "aws_access_key",
    category: "AWS_CREDENTIALS",
    placeholderPrefix: "AWS_KEY",
    regex: String.raw`AKIA[0-9A-Z]{16}`,
  },
  {
    name: "aws_secret_key",
    category: "AWS_CREDENTIALS",
    placeholderPrefix: "AWS_SECRET",
    regex: String.raw`(?i)aws(.{0,20})?(secret|key)["']?\s*[:=]\s*["']?[A-Za-z0-9/+=]{40}["']?`,
  },
  // DATABASE
  {
    name: "postgres_url",
    category: "DATABASE_CREDENTIALS",
    placeholderPrefix: "DB_URL",
    regex: String.raw`postgres(?:ql)?://[A-Za-z0-9._-]+:[^@]+@[A-Za-z0-9._-]+:[0-9]+/[A-Za-z0-9_-]+`,
  },
  {
    name: "mysql_url",
    category: "DATABASE_CREDENTIALS",
    placeholderPrefix: "DB_URL",
    regex: String.raw`mysql://[A-Za-z0-9._-]+:[^@]+@[A-Za-z0-9._-]+:[0-9]+/[A-Za-z0-9_-]+`,
  },
  {
    name: "mongo_url",
    category: "DATABASE_CREDENTIALS",
    placeholderPrefix: "DB_URL",
    regex: String.raw`mongodb(?:\+srv)?:\/\/[^:]+:[^@]+@[A-Za-z0-9._-]+:[0-9]+/[A-Za-z0-9_-]+`,
  },
  // API_KEYS
  {
    name: "generic_api_key",
    category: "API_KEYS",
    placeholderPrefix: "API_KEY",
    regex: String.raw`\b(api[_-]?key|token)\s*[:=]\s*["']?[A-Za-z0-9_\-]{16,64}["']?\b`,
  },
  {
    name: "openai_key",
    category: "API_KEYS",
    placeholderPrefix: "API_KEY",
    regex: String.raw`sk-[A-Za-z0-9]{20,}`,
  },
  {
    name: "google_api_key",
    category: "API_KEYS",
    placeholderPrefix: "API_KEY",
    regex: String.raw`AIza[0-9A-Za-z\-_]{35}`,
  },
  {
    name: "github_token",
    category: "API_KEYS",
    placeholderPrefix: "GITHUB_TOKEN",
    regex: String.raw`gh[pousr]_[A-Za-z0-9]{36,}`,
  },
  {
    name: "stripe_secret",
    category: "API_KEYS",
    placeholderPrefix: "STRIPE_KEY",
    regex: String.raw`sk_(live|test)_[0-9a-zA-Z]{20,}`,
  },
  {
    name: "slack_token",
    category: "API_KEYS",
    placeholderPrefix: "SLACK_TOKEN",
    regex: String.raw`xox[baprs]-[0-9A-Za-z-]+`,
  },
  // TOKENS
  {
    name: "jwt_token",
    category: "TOKENS",
    placeholderPrefix: "JWT",
    regex: String.raw`eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+`,
  },
  {
    name: "bearer_context",
    category: "TOKENS",
    placeholderPrefix: "BEARER",
    regex: String.raw`\b(Bearer)\s+[A-Za-z0-9._\-]{20,}\b`,
  },
  // SSH
  {
    name: "ssh_private_key",
    category: "SSH_KEYS",
    placeholderPrefix: "SSH_KEY",
    regex: String.raw`-----BEGIN (RSA|DSA|EC|OPENSSH) PRIVATE KEY-----[\s\S]+?-----END (RSA|DSA|EC|OPENSSH) PRIVATE KEY-----`,
  },
  // CLOUD
  {
    name: "azure_key",
    category: "CLOUD_KEYS",
    placeholderPrefix: "AZURE_KEY",
    regex: String.raw`AZ[a-zA-Z0-9]{32}`,
  },
  {
    name: "gitlab_token",
    category: "CI_CD_CONFIGS",
    placeholderPrefix: "GITLAB_TOKEN",
    regex: String.raw`glpat-[0-9a-zA-Z\-_]{20,}`,
  },
  // PII (high-signal patterns; not exhaustive)
  {
    name: "email",
    category: "PII",
    placeholderPrefix: "EMAIL",
    regex: String.raw`\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b`,
  },
  {
    name: "ipv4_address",
    category: "PII",
    placeholderPrefix: "IP",
    regex: String.raw`\b(?:\d{1,3}\.){3}\d{1,3}\b`,
  },
  {
    name: "credit_card",
    category: "PII",
    placeholderPrefix: "CARD",
    regex: String.raw`\b(?:\d[ -]*?){13,16}\b`,
  },
  {
    name: "ssn",
    category: "PII",
    placeholderPrefix: "SSN",
    regex: String.raw`\b\d{3}-\d{2}-\d{4}\b`,
  },
  {
    name: "phone_number",
    category: "PII",
    placeholderPrefix: "PHONE",
    regex: String.raw`(\+?\d{1,3}[\s-]?)?(\(?\d{2,4}\)?[\s-]?)?\d{3,4}[\s-]?\d{4}`,
  },
];