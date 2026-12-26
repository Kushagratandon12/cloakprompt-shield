import { ext } from "./extension-api";

const SESSION_PREFIX = "__cps_session__";

/** Namespaced session keys (Firefox may lack `storage.session` on older builds). */
export async function sessionGet<T extends string>(
  keys: T | T[],
): Promise<Record<T, unknown>> {
  const list = Array.isArray(keys) ? keys : [keys];
  if (ext.storage.session) {
    return ext.storage.session.get(list) as Promise<Record<T, unknown>>;
  }
  const localKeys = list.map((k) => `${SESSION_PREFIX}${k}`);
  const raw = await ext.storage.local.get(localKeys);
  const out = {} as Record<T, unknown>;
  for (const k of list) {
    out[k] = raw[`${SESSION_PREFIX}${k}`];
  }
  return out;
}

export async function sessionSet(items: Record<string, unknown>): Promise<void> {
  if (ext.storage.session) {
    await ext.storage.session.set(items);
    return;
  }
  const mapped: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(items)) {
    mapped[`${SESSION_PREFIX}${k}`] = v;
  }
  await ext.storage.local.set(mapped);
}

export async function sessionRemove(keys: string | string[]): Promise<void> {
  const list = Array.isArray(keys) ? keys : [keys];
  if (ext.storage.session) {
    await ext.storage.session.remove(list);
    return;
  }
  await ext.storage.local.remove(list.map((k) => `${SESSION_PREFIX}${k}`));
}