import type {
  ConversationMapping,
  DetectedEntity,
  PlaceholderMapping,
  RedactionResult,
} from "@cloakprompt/shared";

export function buildPlaceholderMap(result: RedactionResult): Record<string, PlaceholderMapping> {
  const map: Record<string, PlaceholderMapping> = {};
  const now = Date.now();
  for (const ent of result.entities) {
    if (ent.excluded || !ent.placeholder || ent.placeholder === ent.value) continue;
    if (map[ent.placeholder]) continue;
    map[ent.placeholder] = {
      placeholder: ent.placeholder,
      originalValue: ent.value,
      category: ent.category,
      createdAt: now,
    };
  }
  return map;
}

export function createConversationMapping(
  result: RedactionResult,
  tabId: number,
  platform: ConversationMapping["platform"],
  retentionHours: number,
): ConversationMapping {
  const expiresAt = Date.now() + retentionHours * 60 * 60 * 1000;
  return {
    id: result.mappingId,
    tabId,
    platform,
    placeholders: buildPlaceholderMap(result),
    expiresAt,
  };
}

export function restorePlaceholders(
  text: string,
  placeholders: Record<string, PlaceholderMapping>,
): string {
  let restored = text;
  const keys = Object.keys(placeholders).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    const original = placeholders[key]?.originalValue;
    if (!original) continue;
    restored = restored.split(key).join(original);
  }
  return restored;
}

export function isMappingExpired(mapping: ConversationMapping, now = Date.now()): boolean {
  return now >= mapping.expiresAt;
}

export function pruneExpiredMappings(
  mappings: ConversationMapping[],
  now = Date.now(),
): ConversationMapping[] {
  return mappings.filter((m) => !isMappingExpired(m, now));
}

export function mergeEntityUpdates(
  entities: DetectedEntity[],
  updates: Partial<DetectedEntity> & { id: string }[],
): DetectedEntity[] {
  const byId = new Map(updates.map((u) => [u.id, u]));
  return entities.map((e) => {
    const patch = byId.get(e.id);
    return patch ? { ...e, ...patch } : e;
  });
}