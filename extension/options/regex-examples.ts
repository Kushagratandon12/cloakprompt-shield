export const REGEX_EXAMPLES = [
  {
    label: "Employee ID",
    name: "Employee ID",
    regex: String.raw`(?i)\bemp[_-]?[a-z0-9]{6,12}\b`,
    placeholderPrefix: "EMP_ID",
  },
  {
    label: "Internal API Token",
    name: "Internal API Token",
    regex: String.raw`(?i)\binternal[_-]?(?:api[_-]?)?token[_-]?[a-z0-9]{16,64}\b`,
    placeholderPrefix: "INT_TOKEN",
  },
  {
    label: "Staging URL",
    name: "Staging URL",
    regex: String.raw`https?://[a-z0-9.-]*staging[a-z0-9.-]*\.[a-z]{2,}(?:/[^\s]*)?`,
    placeholderPrefix: "STAGING_URL",
  },
  {
    label: "Jira Ticket Key",
    name: "Jira Ticket Key",
    regex: String.raw`\b[A-Z][A-Z0-9]+-\d+\b`,
    placeholderPrefix: "JIRA",
  },
] as const;