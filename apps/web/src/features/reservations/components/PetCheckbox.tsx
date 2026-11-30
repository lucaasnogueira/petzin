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
    <label className={`checkbox-card ${checked ? 'is-checked' : ''}`}>
      <input type="checkbox" checked={checked} onChange={onToggle} />
      <SpeciesIcon species={pet.species} />
      <span>
        {pet.name}
        <span className="muted small"> · {speciesLabels[pet.species]}</span>
      </span>
    </label>
  );
}
