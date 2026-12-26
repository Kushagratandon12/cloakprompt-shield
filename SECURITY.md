# Security Policy

## Reporting

Please report vulnerabilities privately via GitHub Security Advisories on this repository.

If a issue is confirmed and published, we will request a **CVE** through GitHub’s CNA process where applicable. **CVE IDs describe vulnerabilities, not the product itself.** For inventory and scanner naming, use the **CPE** entries in [docs/STORE_LISTING.md](./docs/STORE_LISTING.md).

## Design commitments

- Sensitive content is scanned and redacted **locally** in the browser.
- The extension must not exfiltrate prompt text for detection.
- Extension pages use a strict CSP without remote script or network connect targets.
- User-supplied regex patterns are length-limited and screened for catastrophic backtracking patterns.

## Out of scope for MVP guarantees

- Compromise of the host AI site itself
- Malicious extensions running with higher privilege
- Clipboard or drag-and-drop paths that bypass the chat input interceptors

## Safe failure

If interception cannot bind to a prompt control, the extension surfaces a warning. Users should pause sending secrets until protection is active.