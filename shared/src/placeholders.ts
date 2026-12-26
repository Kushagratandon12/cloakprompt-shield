const PLACEHOLDER_SOURCE = /\[[A-Z][A-Z0-9_]*_\d+\]/;

export function countUniquePlaceholders(text: string): number {
  return listUniquePlaceholders(text).length;
}

export function listUniquePlaceholders(text: string): string[] {
  const found: string[] = [];
  const re = new RegExp(PLACEHOLDER_SOURCE.source, "g");
  let m = re.exec(text);
  while (m) {
    found.push(m[0]);
    m = re.exec(text);
  }
  return [...new Set(found)];
}

export function replacePlaceholder(text: string, placeholder: string, value: string): string {
  return text.replaceAll(placeholder, value);
}