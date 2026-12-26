# Contributing to CloakPrompt Shield

Thank you for helping improve local-first AI security tooling.

## Development setup

1. Node.js 20+
2. Yarn 1.x (`corepack enable` or `npm i -g yarn`)
3. `yarn install`
4. `yarn dev` for extension watch build
5. `yarn test` before opening a PR

## Code organization

- Keep detection/redaction/restoration free of UI imports.
- Platform-specific DOM logic belongs in `extension/content/platforms/`.
- Never log raw prompt text from production code paths.

## Pull requests

- Include tests for detection/redaction changes.
- Use synthetic secrets in fixtures only.
- Document security-relevant behavior in `docs/ARCHITECTURE.md` when it changes.