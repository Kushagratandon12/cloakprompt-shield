# CloakPrompt Shield

Local-first browser extension that detects and redacts sensitive information **before** prompts are sent to external AI platforms (ChatGPT, Google Gemini; Claude-ready architecture).

Detection and redaction run entirely in your browser. Prompt content is not sent to CloakPrompt or any third-party detection service.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    CS[Content scripts + platform adapters]
    DE[Detection engine]
    RE[Redaction engine]
    RS[Restoration engine]
    PE[Policy engine]
    UI[Popup / Options / Side panel / Review modal]
    BG[MV3 service worker]
  end
  CS --> DE
  DE --> RE
  RE --> CS
  CS --> UI
  CS --> BG
  RS --> CS
  PE --> CS
```

| Package | Responsibility |
|--------|----------------|
| `packages/detection-engine` | Regex + keyword detection (ported from [cloakprompt-cli](https://github.com/cloakprompt/cloakprompt-cli) patterns) |
| `packages/redaction-engine` | Numbered placeholders (`[EMAIL_1]`), exclusions, review payload |
| `packages/restoration-engine` | Per-tab mapping TTL, placeholder restore in assistant output |
| `packages/policy-engine` | Platform gating, edition hooks, document-protection stub |
| `extension/` | MV3 shell, ChatGPT/Gemini adapters, UI |

## Features (MVP)

- Local detection for PII and common secrets (AWS, API keys, JWT, DB URLs, SSH keys, etc.)
- Consistent numbered redaction with manual review (default) or automatic mode
- ChatGPT and Gemini content-script integration with `MutationObserver` rebind
- Restoration of placeholders in assistant messages where DOM text is accessible
- Popup dashboard, options, side-panel activity (metadata only — no raw prompts in logs)
- Custom regex + keywords with ReDoS guards and prompt size limits

## Installation (development)

```bash
cd cloakprompt-shield
yarn install
yarn build
```

**Chrome**

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. **Load unpacked** → select the `dist` directory

**Firefox (128+)**

1. `yarn firefox:run` after build, or open `about:debugging` → **Load Temporary Add-on** → `dist/manifest.json`

Publishing both stores from one build: see [docs/BROWSERS.md](./docs/BROWSERS.md) and [docs/STORE_LISTING.md](./docs/STORE_LISTING.md).

For live development:

```bash
yarn dev
```

Then reload the extension from `chrome://extensions` after changes.

## Security & privacy

- No external API calls for detection/redaction (`connect-src 'none'` on extension pages)
- Mappings kept in the service worker memory per tab; activity log stores categories and placeholders only
- User-defined regex validated and rejected when nested quantifiers pose ReDoS risk
- Input capped at 512 KB per scan

See [SECURITY.md](./SECURITY.md) and [PRIVACY.md](./PRIVACY.md).

## Known limitations

- DOM interception depends on each provider’s UI; adapters may need updates when sites change
- Regex cannot reliably detect all PII/secrets; false positives and misses are possible
- If the prompt surface cannot be found, a visible warning is shown — **do not rely on interception alone** for high-risk data
- Document upload scanning is architecture-only in this MVP (text prompts first)
- Claude host is configured but adapter is not shipped yet

## Screenshots

<!-- TODO: add popup, review modal, and options screenshots -->

## Roadmap

- Claude adapter
- Optional on-device ML/NER via `DetectionModel` interface
- Pro: document protection (PDF/DOCX/TXT) locally in-browser
- Enterprise: centralized policies, audit exports, managed deployment

## Tests

```bash
yarn test
yarn playwright
```

## License

Apache-2.0 — see [LICENSE](./LICENSE).