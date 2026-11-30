/** Um PATCH sem nenhum campo informado não deve gerar escrita no banco. */
export function hasChanges(changes: object): boolean {
  return Object.values(changes).some((value) => value !== undefined);
}
