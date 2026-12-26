import type { DetectionCategory } from "@cloakprompt/shared";

/** Semantic badge tones for category chips (strict palette). */
export type CategoryTone = "amber" | "indigo" | "slate";

export function categoryTone(category: DetectionCategory): CategoryTone {
  if (category === "AWS_CREDENTIALS" || category === "DATABASE_CREDENTIALS") {
    return "amber";
  }
  if (category === "PII" || category === "API_KEYS" || category === "TOKENS") {
    return "indigo";
  }
  return "slate";
}

/** Class names for content-script modal (shadow DOM). */
export function categoryBadgeClass(category: DetectionCategory): string {
  const tone = categoryTone(category);
  if (tone === "amber") return "cps-badge-amber";
  if (tone === "indigo") return "cps-badge-indigo";
  return "cps-badge-slate";
}

const ACRONYMS = new Set(["PII", "AWS", "API", "SSH", "CI", "CD"]);

export function formatCategoryLabel(category: DetectionCategory): string {
  return category
    .split("_")
    .map((w, i) => (ACRONYMS.has(w) ? w : i === 0 ? w.charAt(0) + w.slice(1).toLowerCase() : w.toLowerCase()))
    .join(" ")
    .replace("CI CD", "CI/CD")
    .replace(/^Devops/, "DevOps");
}

export const CATEGORY_GROUPS: {
  title: string;
  categories: DetectionCategory[];
}[] = [
  {
    title: "Identity & PII",
    categories: ["PII", "USER_CREDENTIALS", "GENERAL_SECRETS"],
  },
  {
    title: "Cloud & Infrastructure",
    categories: [
      "AWS_CREDENTIALS",
      "KUBERNETES_CONFIG",
      "CI_CD_CONFIGS",
      "CLOUD_KEYS",
      "DEVOPS_CONFIGS",
    ],
  },
  {
    title: "Keys & Databases",
    categories: ["API_KEYS", "DATABASE_CREDENTIALS", "TOKENS", "SSH_KEYS", "BASE64_SECRETS"],
  },
];