import { PawPrint, Plus } from 'lucide-react';
import type { Pet } from '@/api/types';
import { QueryState } from '@/components/ui/QueryState';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { PetCheckbox } from './PetCheckbox';
import './PetSelector.css';

interface PetSelectorProps {
  ownerId?: number;
  query: { error: unknown; data: Pet[] | undefined };
  value: number[];
  onChange: (petIds: number[]) => void;
  onPetCreated: (pet: Pet) => void;
}

export function PetSelector({ ownerId, query, value, onChange, onPetCreated }: PetSelectorProps) {
  const { open } = useWorkspace();
  if (!ownerId) {
    return (
      <p className="pet-picker__empty">
        <PawPrint size={22} aria-hidden /> Escolha o tutor e os pets dele aparecem aqui.
      </p>
    );
  }

  const toggle = (petId: number) =>
    onChange(value.includes(petId) ? value.filter((id) => id !== petId) : [...value, petId]);

  return (
    <QueryState query={query}>
      {(pets) => (
        <div className="pet-picker">
          {pets.map((pet) => (
            <PetCheckbox
              key={pet.id}
              pet={pet}
              checked={value.includes(pet.id)}
              onToggle={() => toggle(pet.id)}
            />
          ))}
          <button
            type="button"
            className="pet-card pet-card--add"
            onClick={() => open({ type: 'new-pet', ownerId, onCreated: onPetCreated })}
          >
            <Plus size={26} aria-hidden /> Novo pet
          </button>
        </div>
      )}
    </QueryState>
  );
}
