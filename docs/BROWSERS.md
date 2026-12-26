# Chrome and Firefox

CloakPrompt Shield targets **Manifest V3** on Chromium (Chrome 116+) and Firefox (128+).

## Build once

```bash
yarn install
yarn build
```

Load **`dist/`** (not the repo root).

## Chrome (unpacked)

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. **Load unpacked** → select the `dist` folder

## Chrome Web Store

```bash
yarn package
```

Upload `release/cloakprompt-shield-*.zip` in the [Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole). Use copy and URLs from [STORE_LISTING.md](./STORE_LISTING.md).

## Firefox (temporary)

```bash
yarn build
yarn firefox:run
```

Requires [Firefox](https://www.mozilla.org/firefox/) and, for `web-ext`, Node dependencies from `yarn install`.

Or manually: `about:debugging` → **This Firefox** → **Load Temporary Add-on** → choose `dist/manifest.json`.

## Firefox Add-ons (AMO)

1. `yarn package`
2. [Firefox Add-on Developer Hub](https://addons.mozilla.org/developers/) → **Submit a New Add-on**
3. Upload the same zip; AMO re-signs with your add-on ID `cloakprompt-shield@kushagratandon12`
4. Provide source zip / build instructions if reviewers request them (`yarn install && yarn build`)

## Firefox vs Chrome behavior

| Feature | Chrome | Firefox |
|---------|--------|---------|
| Side panel | `side_panel` + `sidePanel` permission | `side_panel` (Firefox 128+) |
| Session tab routing | `storage.session` | Same, with local-storage fallback on older builds |
| Service worker | MV3 module SW | MV3 module SW (128+) |

## Lint (Firefox)

```bash
yarn firefox:lint
```

Fix any manifest warnings before AMO submission.