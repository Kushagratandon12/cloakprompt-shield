# Store listing kit (Chrome Web Store + Firefox Add-ons)

Use the **same URLs and copy** on both stores for a consistent, premium presence.

## Canonical URLs (paste into both dashboards)

| Field | URL |
|--------|-----|
| **Homepage / Website** | https://github.com/Kushagratandon12/cloakprompt-shield |
| **Privacy policy** | https://github.com/Kushagratandon12/cloakprompt-shield/blob/main/PRIVACY.md |
| **Support** | https://github.com/Kushagratandon12/cloakprompt-shield/issues |
| **Source / origin project** | https://github.com/Kushagratandon12/cloakprompt |
| **License** | https://github.com/Kushagratandon12/cloakprompt-shield/blob/main/LICENSE |

## Short description (≤ 132 characters)

Local-first AI prompt guard: detect and redact secrets and PII before ChatGPT, Gemini, or Claude—nothing leaves your browser for scanning.

## Detailed description

**CloakPrompt Shield** protects you when using external AI assistants. It runs **entirely in your browser**: your prompts are scanned and sensitive segments are replaced with numbered placeholders **before** they are sent to the provider.

### Why install Shield?

- **Local-first** — no cloud detection service; no telemetry on prompt content  
- **Built for real workflows** — ChatGPT and Google Gemini support with review-before-send  
- **Transparent** — settings dashboard, activity metadata, and optional restore of placeholders in replies  
- **Open source** — Apache-2.0, auditable on GitHub  

Inspired by the [CloakPrompt CLI](https://github.com/Kushagratandon12/cloakprompt); Shield brings the same mindset to everyday browser chat UIs.

### Permissions (plain language)

- **Host access** — only on supported AI sites so content scripts can protect the chat composer  
- **Storage** — save your settings and counters locally  
- **Active tab** — show whether the current tab is a supported platform in the popup  

We do **not** sell data or run third-party analytics on your prompts.

### Developer

Kushagra Tandon — [LinkedIn](https://www.linkedin.com/in/kushagratandon12/)

---

## Product identifiers (security & enterprise catalogs)

> **Note:** A **CVE** (Common Vulnerabilities and Exposures) ID is assigned only when a **specific security flaw** is publicly disclosed. It is not a marketing or store badge. For a stable product ID in security tooling, use **CPE** instead.

| Identifier | Value |
|------------|--------|
| **Firefox add-on ID** | `cloakprompt-shield@kushagratandon12` |
| **CPE 2.3** (name your scanners) | `cpe:2.3:a:kushagratandon:cloakprompt_shield:0.1.0:*:*:*:*:firefox:*:*` |
| **CPE 2.3** (Chromium) | `cpe:2.3:a:kushagratandon:cloakprompt_shield:0.1.0:*:*:*:*:chrome:*:*` |

Vulnerability reports: [SECURITY.md](https://github.com/Kushagratandon12/cloakprompt-shield/blob/main/SECURITY.md) (GitHub Security Advisories).

## Screenshots checklist

1. Popup — protection on, platform chips  
2. Options — Overview dashboard  
3. Review modal — redaction preview  
4. Settings → Profile — creator attribution  

Store size: 1280×800 or 640×400 (Chrome); Firefox accepts similar assets.

## Category suggestions

- **Chrome:** Productivity or Privacy & Security  
- **Firefox:** Privacy & Security  

## Single upload artifact

After `yarn build && yarn package`, upload the same zip from `release/` to both stores (Firefox signs it on AMO; Chrome accepts unsigned upload).