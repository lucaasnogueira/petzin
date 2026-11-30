/** "Pug, Akita\nBoxer" → ["Pug", "Akita", "Boxer"]: aceita lista colada de qualquer lugar. */
export function splitNames(text: string): string[] {
  return text
    .split(/[,;\n\r\t]+/)
    .map((name) => name.trim().replace(/\s+/g, ' '))
    .filter((name) => name !== '');
}

/** Junta sem repetir, ignorando maiúsculas. */
export function mergeNames(current: string[], added: string[]): string[] {
  const merged = [...current];
  for (const name of added) {
    if (!merged.some((item) => item.toLowerCase() === name.toLowerCase())) merged.push(name);
  }
  return merged;
}
