/**
 * Cross-browser extension APIs (Chrome + Firefox MV3).
 * Firefox exposes `browser`; Chromium builds expose `chrome` (also aliased in Firefox).
 */
type ExtApi = typeof chrome;

function api(): ExtApi {
  const g = globalThis as typeof globalThis & { browser?: ExtApi; chrome?: ExtApi };
  return g.browser ?? g.chrome!;
}

export const ext = api();