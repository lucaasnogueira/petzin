import { Pencil, Trash2 } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import type { Breed } from '@/api/types';
import { IconButton } from '@/components/ui/IconButton';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage } from '@/lib/error-message';
import { pluralize } from '@/lib/format';
import { useDeleteBreed, useRenameBreed } from '../queries';

/** Clicar no nome edita ali mesmo: Enter ou sair do campo salva, Esc desiste. */
export function BreedRow({ breed }: { breed: Breed }) {
  const notify = useToast();
  const rename = useRenameBreed();
  const remove = useDeleteBreed();
  const [draft, setDraft] = useState<string | null>(null);
  const inUse = breed.petsCount > 0;

  const save = () => {
    const name = draft?.trim().replace(/\s+/g, ' ') ?? '';
    setDraft(null);
    if (name === '' || name === breed.name) return;
    rename.mutate(
      { id: breed.id, name },
      {
        onSuccess: () => notify(`Raça renomeada para ${name}.`),
        onError: (error) => notify(errorMessage(error, 'Falha ao renomear a raça.'), 'error'),
      },
    );
  };

  const handleRemove = () =>
    remove.mutate(breed.id, {
      onSuccess: () => notify(`Raça ${breed.name} removida.`),
      onError: (error) => notify(errorMessage(error, 'Falha ao remover a raça.'), 'error'),
    });

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== 'Escape') return;
    // Esc desiste da edição sem fechar o painel.
    event.preventDefault();
    if (event.key === 'Enter') save();
    else setDraft(null);
  };

  return (
    <li className="breed-row">
      {draft === null ? (
        <button
          type="button"
          className="breed-row__name"
          title="Clique para renomear"
          onClick={() => setDraft(breed.name)}
        >
          {rename.isPending ? rename.variables.name : breed.name}
        </button>
      ) : (
        <input
          className="input"
          aria-label={`Novo nome de ${breed.name}`}
          autoFocus
          maxLength={80}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={(event) => event.target.select()}
          onBlur={save}
          onKeyDown={handleKeyDown}
        />
      )}
      <span className="muted small">
        {inUse ? pluralize(breed.petsCount, 'pet', 'pets') : 'sem pets'}
      </span>
      <span className="breed-row__actions">
        <IconButton label={`Renomear ${breed.name}`} onClick={() => setDraft(breed.name)}>
          <Pencil size={17} />
        </IconButton>
        <IconButton
          label={inUse ? `${breed.name} está em uso` : `Remover ${breed.name}`}
          disabled={inUse || remove.isPending}
          onClick={handleRemove}
        >
          <Trash2 size={17} />
        </IconButton>
      </span>
    </li>
  );
}
