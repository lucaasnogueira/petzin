import { ListPlus } from 'lucide-react';
import type { Species } from '@/api/types';
import { FieldShell } from '@/components/ui/FieldShell';
import { IconButton } from '@/components/ui/IconButton';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { BreedSelect } from './BreedSelect';
import './BreedSelect.css';

interface BreedFieldProps {
  species: Species;
  value: string;
  onChange: (breed: string) => void;
  error?: string;
}

/** Raça + atalho para cadastrar várias. */
export function BreedField({ species, value, onChange, error }: BreedFieldProps) {
  const { open } = useWorkspace();
  return (
    <FieldShell label="Raça" error={error}>
      {(control) => (
        <div className="breed-select">
          <BreedSelect
            {...control}
            species={species}
            value={value}
            onChange={onChange}
            placeholder="Busque ou digite uma nova"
          />
          <IconButton
            label="Gerenciar raças"
            variant="outline"
            onClick={() => open({ type: 'breeds', species })}
          >
            <ListPlus size={20} />
          </IconButton>
        </div>
      )}
    </FieldShell>
  );
}
