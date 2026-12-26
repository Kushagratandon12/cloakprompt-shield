# Privacy Policy (extension-local)

CloakPrompt Shield does **not** operate a cloud backend for core protection in this MVP.

## Data that stays on your device

- Settings (browser `storage.local`)
- Aggregate counters (detections, redactions)
- Activity metadata (timestamps, categories, placeholder labels — **not** original secret values in persistent logs)
- Short-lived redaction mappings in the service worker memory (per tab, TTL configurable)

## Data that is not collected

- Prompt or response content for analytics
- Third-party telemetry
- Remote storage of original prompts

## AI providers

Redacted text is sent to the AI site you are using (e.g. OpenAI, Google) under **their** policies when you choose to send. CloakPrompt Shield only replaces sensitive segments before that transfer when protection is active.