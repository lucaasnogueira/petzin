import { Plus, Trash2 } from 'lucide-react';
import { Controller, useFieldArray, useWatch, type UseFormReturn } from 'react-hook-form';
import { SpeciesSelect } from '@/components/domain/SpeciesSelect';
import { Button } from '@/components/ui/Button';
import '@/components/ui/Field.css';
import { IconButton } from '@/components/ui/IconButton';
import { BreedSelect } from '@/features/breeds/components/BreedSelect';
import { emptyFamilyPet, type FamilyFormInput, type FamilyFormOutput } from '../family.schema';
import './FamilyPets.css';

interface FamilyPetsProps {
  form: UseFormReturn<FamilyFormInput, unknown, FamilyFormOutput>;
}

/** Pets cadastrados junto com o tutor: uma linha para cada, quantas precisar. */
export function FamilyPets({ form }: FamilyPetsProps) {
  const { control, register, setValue, formState } = form;
  const { fields, append, remove } = useFieldArray({ control, name: 'pets' });
  const pets = useWatch({ control, name: 'pets' });
  const errors = formState.errors.pets;

  return (
    <div className="family-pets" role="group" aria-label="Pets do tutor">
      <span className="field__label">Pets</span>
      {fields.map(({ id }, index) => {
        const position = index + 1;
        const message = errors?.[index]?.name?.message ?? errors?.[index]?.breed?.message;
        return (
          <div key={id} className="family-pets__row">
            <input
              className="input"
              aria-label={`Pet ${position}`}
              aria-invalid={Boolean(message)}
              placeholder="Rex"
              {...register(`pets.${index}.name`)}
            />
            <Controller
              control={control}
              name={`pets.${index}.species`}
              render={({ field }) => (
                <SpeciesSelect
                  aria-label={`Espécie do pet ${position}`}
                  value={field.value}
                  onChange={(species) => {
                    field.onChange(species);
                    // A raça é da espécie anterior.
                    setValue(`pets.${index}.breed`, '');
                  }}
                />
              )}
            />
            <Controller
              control={control}
              name={`pets.${index}.breed`}
              render={({ field }) => (
                <BreedSelect
                  aria-label={`Raça do pet ${position}`}
                  placeholder="Raça"
                  species={pets[index]?.species ?? 'DOG'}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <IconButton label={`Tirar pet ${position}`} onClick={() => remove(index)}>
              <Trash2 size={17} />
            </IconButton>
            {message && (
              <p className="field__error" role="alert">
                {message}
              </p>
            )}
          </div>
        );
      })}
      <Button
        variant="ghost"
        size="sm"
        icon={<Plus size={16} aria-hidden />}
        onClick={() => append(emptyFamilyPet)}
      >
        Mais um pet
      </Button>
    </div>
  );
}
