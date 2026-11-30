import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { BreedsCreated, Species } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { ChipsInput } from '@/components/ui/ChipsInput';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { mergeNames, splitNames } from '@/components/ui/split-names';
import { useToast } from '@/components/ui/toast-context';
import { pluralize } from '@/lib/format';
import { useCreateBreeds } from '../queries';

function summary({ created, skipped }: BreedsCreated): string {
  const added = `${pluralize(created.length, 'raça adicionada', 'raças adicionadas')}`;
  return skipped > 0
    ? `${added}, ${pluralize(skipped, 'já existia', 'já existiam')}.`
    : `${added}.`;
}

export function BreedsAdder({ species }: { species: Species }) {
  const notify = useToast();
  const createBreeds = useCreateBreeds();
  const [names, setNames] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  // O que ainda está sendo digitado também conta.
  const pending = mergeNames(names, splitNames(draft));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (pending.length === 0) return;
    createBreeds.mutate(
      { species, names: pending },
      {
        onSuccess: (result) => {
          notify(summary(result));
          setNames([]);
          setDraft('');
        },
      },
    );
  };

  return (
    <form className="breeds__add" onSubmit={handleSubmit}>
      <div className="breeds__add-row">
        <ChipsInput
          label="Novas raças"
          placeholder="Pug, Akita, Boxer..."
          value={names}
          onChange={setNames}
          draft={draft}
          onDraftChange={setDraft}
        />
        <Button
          type="submit"
          icon={<Plus size={16} aria-hidden />}
          loading={createBreeds.isPending}
          disabled={pending.length === 0}
        >
          {pending.length > 1 ? `Adicionar ${pending.length}` : 'Adicionar'}
        </Button>
      </div>
      <p className="muted small">Separe com Enter ou vírgula, ou cole uma lista inteira.</p>
      <ErrorAlert error={createBreeds.error} />
    </form>
  );
}
