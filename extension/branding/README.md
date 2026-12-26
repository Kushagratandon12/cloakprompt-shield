# Extension branding assets

| File | Purpose |
|------|---------|
| `logo.png` | **Master raster** — toolbar icon source (shield + lock artwork) |
| `logo.svg` | **Master vector** — matches theme (slate / blue→emerald); used in popup & settings UI |
| `../icons/icon-*.png` | Chrome/Firefox manifest icons — run `yarn icons` after changing `logo.png` |
| `creator.jpg` (optional) | Your photo on **Settings → Profile → About the creator** (square, ≥256×256 px) |

## Refresh toolbar icons

```bash
yarn icons
yarn build
```

Icons are generated with stepped downscaling and a light sharpen pass so **16×16** stays crisp in the toolbar.

## Legacy

Repo-root `cloak-shield.png` is deprecated; use `logo.png` here instead.