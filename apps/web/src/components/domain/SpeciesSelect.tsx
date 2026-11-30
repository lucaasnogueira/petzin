import { SPECIES, type Species } from '@/api/types';
import { speciesLabels } from '@/lib/labels';
import { Combobox, type ComboboxProps } from '../ui/Combobox';
import { SpeciesIcon } from './SpeciesIcon';

const options = SPECIES.map((species) => ({
  value: species,
  label: speciesLabels[species],
  media: <SpeciesIcon species={species} />,
}));

interface SpeciesSelectProps extends Omit<ComboboxProps, 'value' | 'options' | 'onChange'> {
  value: Species | '';
  /** Vazio só acontece com `clearable`. */
  onChange: (species: Species | '') => void;
}

export function SpeciesSelect({ onChange, ...props }: SpeciesSelectProps) {
  return (
    <Combobox {...props} options={options} onChange={(value) => onChange(value as Species | '')} />
  );
}
