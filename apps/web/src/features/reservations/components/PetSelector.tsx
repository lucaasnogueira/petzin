import { Link } from 'react-router';
import type { Pet } from '@/api/types';
import { QueryState } from '@/components/ui/QueryState';
import { PetCheckbox } from './PetCheckbox';
import './PetSelector.css';

interface PetSelectorProps {
  ownerId?: number;
  query: { error: unknown; data: Pet[] | undefined };
  value: number[];
  onChange: (petIds: number[]) => void;
}

export function PetSelector({ ownerId, query, value, onChange }: PetSelectorProps) {
  if (!ownerId) return <p className="muted">Selecione o tutor para ver os pets.</p>;

  const toggle = (petId: number) =>
    onChange(value.includes(petId) ? value.filter((id) => id !== petId) : [...value, petId]);

  return (
    <QueryState query={query}>
      {(pets) =>
        pets.length === 0 ? (
          <p className="muted">
            Este tutor não tem pets. <Link to={`/owners/${ownerId}`}>Cadastrar pet</Link>
          </p>
        ) : (
          <div className="checkbox-list">
            {pets.map((pet) => (
              <PetCheckbox
                key={pet.id}
                pet={pet}
                checked={value.includes(pet.id)}
                onToggle={() => toggle(pet.id)}
              />
            ))}
          </div>
        )
      }
    </QueryState>
  );
}
