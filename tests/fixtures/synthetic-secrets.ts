/** Synthetic-only test strings — never use real credentials. */

export const SAMPLE_PROMPT = [
  "My email is user.name@example.com and my AWS key is AKIAIOSFODNN7EXAMPLE.",
  "Connect with postgres://app_user:fakePass123@db.internal.corp:5432/analytics",
  "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U",
  "GitHub token ghp_abcdefghijklmnopqrstuvwxyz1234567890AB",
].join(" ");

export const REPEATED_EMAIL_PROMPT =
  "Contact me at repeat@example.com or repeat@example.com for details.";

export const FALSE_POSITIVE_PROMPT =
  "The version number is 1.2.3.4 and this is not a secret.";

export const LARGE_PROMPT = "x".repeat(600_000);