# Architecture

## Local-first pipeline

1. **Platform adapter** locates the prompt surface and send controls.
2. **Policy engine** checks global enablement and per-platform toggles.
3. **Detection engine** returns non-overlapping entities (builtin YAML-ported rules + custom regex/keywords).
4. **Redaction engine** assigns stable numbered placeholders per value and category prefix.
5. User **review modal** (manual mode) or automatic send applies redacted text.
6. **Restoration engine** maps placeholders back when assistant nodes expose plain text.

## Extension processes (MV3)

| Surface | Role |
|---------|------|
| Content script | Intercept send, run engines, host review shadow UI |
| Service worker | Settings, stats, activity, in-memory mappings |
| Popup / Options / Side panel | React + Tailwind configuration and visibility |

## Message validation

`shared/messages.ts` exposes `isExtensionMessage` — the service worker rejects unknown envelopes.

## Document protection (future)

`policy-engine` exports `documentProtectionAdapter` with MIME allow-list and a no-op Community MVP implementation. Pro tier can wire `scanLocally` to in-browser parsers without network upload.

## Edition tiers (not enforced in MVP)

| Tier | Hooks |
|------|--------|
| Community | Builtin detection, custom rules, ChatGPT/Gemini |
| Pro | `featureEnabled('advanced_detection')`, documents |
| Enterprise | `featureEnabled('team_policies')` |

No payment or auth is implemented; hooks are boolean guards only.

## Testing strategy

- Vitest: engines, security guards, synthetic dataset
- Playwright: lightweight smoke importing engines (full extension E2E can load `dist` in future CI)

## Relation to cloakprompt-cli

Regex categories in `packages/detection-engine/src/patterns.ts` are ported from `cloakprompt-cli/cloakprompt/config/regex_cleanup.yaml`. The CLI uses static `<REDACT_*>` tags; the extension uses numbered `[PREFIX_n]` placeholders for review and restoration.