import { useState } from 'react';
import type { Owner } from '@/api/types';
import { FieldShell } from '@/components/ui/FieldShell';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { formatPhone } from '@/lib/format';
import { useOwner, useOwners } from '../queries';
import './OwnerPicker.css';

const MAX_OPTIONS = 50;

interface OwnerPickerProps {
  value?: number;
  onChange: (ownerId: number | undefined) => void;
  error?: string;
}

/** Busca + seleção de tutor; usado no cadastro de pet e na nova reserva. */
export function OwnerPicker({ value, onChange, error }: OwnerPickerProps) {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const owners = useOwners({ search: debouncedSearch, pageSize: MAX_OPTIONS });
  const selected = useOwner(value);

  const found: Owner[] = owners.data?.data ?? [];
  // O tutor escolhido continua na lista mesmo fora do filtro; senão o select ficaria em branco.
  const options =
    selected.data && !found.some(({ id }) => id === selected.data.id)
      ? [selected.data, ...found]
      : found;

  return (
    <FieldShell
      label="Tutor"
      required
      error={error}
      hint={owners.isFetching ? 'Buscando...' : undefined}
    >
      {(control) => (
        <div className="owner-picker">
          <input
            type="search"
            className="input"
            placeholder="Filtrar por nome ou telefone"
            aria-label="Filtrar tutores"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            className="input"
            {...control}
            value={value ?? ''}
            onChange={(event) => onChange(Number(event.target.value) || undefined)}
          >
            <option value="">Selecione o tutor</option>
            {options.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} · {formatPhone(owner.phone)}
              </option>
            ))}
          </select>
        </div>
      )}
    </FieldShell>
  );
}
