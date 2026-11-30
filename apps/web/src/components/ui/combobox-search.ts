/** "São Bernardo" → "sao bernardo": busca sem depender de acento ou maiúscula. */
export function searchable(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function matchesSearch(text: string, search: string): boolean {
  return searchable(text).includes(searchable(search));
}
