import { Check } from 'lucide-react';
import type { Pet } from '@/api/types';
import { SpeciesIcon } from '@/components/domain/SpeciesIcon';
import { speciesLabels } from '@/lib/labels';

interface PetCheckboxProps {
  pet: Pet;
  checked: boolean;
  onToggle: () => void;
}

export function PetCheckbox({ pet, checked, onToggle }: PetCheckboxProps) {
  return (
    <label className={`pet-card ${checked ? 'is-checked' : ''}`}>
      <input type="checkbox" checked={checked} onChange={onToggle} />
      <span className="pet-card__check" aria-hidden>
        <Check size={15} strokeWidth={3.5} />
      </span>
      <SpeciesIcon species={pet.species} size="lg" />
      <span className="pet-card__text">
        <strong>{pet.name}</strong>
        <span className="muted small">{pet.breed ?? speciesLabels[pet.species]}</span>
      </span>
    </label>
  );
}
