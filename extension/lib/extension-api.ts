type ExtApi = typeof chrome;

function api(): ExtApi {
  const g = globalThis as typeof globalThis & { browser?: ExtApi; chrome?: ExtApi };
  return g.browser ?? g.chrome!;
}

export const ext = api();