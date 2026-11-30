import type { Species } from '@/api/types';
import { Combobox, type ComboboxProps } from '@/components/ui/Combobox';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage } from '@/lib/error-message';
import { useBreedOptions, useCreateBreeds } from '../queries';

interface BreedSelectProps extends Omit<
  ComboboxProps,
  'options' | 'remote' | 'create' | 'clearable'
> {
  species: Species;
}

/** Raça da espécie, pelo nome. Digitar uma nova cadastra na hora, sem sair do campo. */
export function BreedSelect({ species, onChange, ...props }: BreedSelectProps) {
  const notify = useToast();
  const createBreeds = useCreateBreeds();
  const { items, remote } = useBreedOptions(species);

  const create = (name: string) =>
    createBreeds.mutate(
      { species, names: [name] },
      {
        onSuccess: ({ created }) => {
          const breed = created.at(0)?.name ?? name;
          notify(`Raça ${breed} cadastrada.`);
          onChange(breed);
        },
        onError: (error) => notify(errorMessage(error, 'Falha ao cadastrar a raça.'), 'error'),
      },
    );

  return (
    <Combobox
      {...props}
      clearable
      onChange={onChange}
      options={items.map(({ name }) => ({ value: name, label: name }))}
      remote={remote}
      create={{ label: (text) => `Cadastrar "${text}"`, onCreate: create }}
    />
  );
}
