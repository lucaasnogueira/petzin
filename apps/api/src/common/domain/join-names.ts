/** "Rex", "Rex e Bolinha", "Rex, Bolinha e Thor" (sem repetir nomes). */
export function joinNames(items: ReadonlyArray<{ name: string }>): string {
  const names = [...new Set(items.map((item) => item.name))];
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;
}
