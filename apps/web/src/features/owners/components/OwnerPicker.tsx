import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Combobox } from '@/components/ui/Combobox';
import { FieldShell } from '@/components/ui/FieldShell';
import { IconButton } from '@/components/ui/IconButton';
import { InitialsAvatar } from '@/components/ui/InitialsAvatar';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { formatPhone } from '@/lib/format';
import { useOwnerOptions } from '../queries';
import './OwnerPicker.css';
import { SelectedOwner } from './SelectedOwner';

interface OwnerPickerProps {
  value?: number;
  onChange: (ownerId: number | undefined) => void;
  error?: string;
}

/** Busca, seleção e criação de tutor em um campo só; usado no pet e na reserva. */
export function OwnerPicker({ value, onChange, error }: OwnerPickerProps) {
  const { open } = useWorkspace();
  const [changing, setChanging] = useState(false);
  const { items, remote } = useOwnerOptions();

  /** O novo tutor já volta selecionado; o texto da busca vira o nome dele. */
  const createOwner = (name = '') =>
    open({ type: 'new-owner', name, onCreated: (owner) => onChange(owner.id) });

  return (
    <FieldShell label="Tutor" required error={error}>
      {(control) =>
        value !== undefined ? (
          <SelectedOwner
            id={control.id}
            ownerId={value}
            onChange={() => {
              setChanging(true);
              onChange(undefined);
            }}
          />
        ) : (
          <div className="owner-picker">
            <Combobox
              {...control}
              value=""
              autoFocus={changing}
              placeholder="Busque por nome ou telefone"
              options={items.map((owner) => ({
                value: String(owner.id),
                label: owner.name,
                description: formatPhone(owner.phone),
                media: <InitialsAvatar name={owner.name} />,
              }))}
              onChange={(id) => onChange(Number(id))}
              remote={remote}
              create={{
                label: (text) => (text ? `Cadastrar "${text}"` : 'Cadastrar novo tutor'),
                description: 'Volta para cá já selecionado',
                always: true,
                onCreate: createOwner,
              }}
            />
            <IconButton label="Novo tutor" variant="outline" onClick={() => createOwner()}>
              <Plus size={20} />
            </IconButton>
          </div>
        )
      }
    </FieldShell>
  );
}
