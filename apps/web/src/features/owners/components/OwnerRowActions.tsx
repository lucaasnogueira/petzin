import { CalendarPlus, Pencil, Trash2 } from 'lucide-react';
import type { Owner } from '@/api/types';
import { IconButton } from '@/components/ui/IconButton';
import { RowActions } from '@/components/ui/RowActions';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { useRemoveOwner } from '../use-remove-owner';

export function OwnerRowActions({ owner }: { owner: Owner }) {
  const { open } = useWorkspace();
  const { removeOwner, isRemoving } = useRemoveOwner();
  return (
    <RowActions>
      <IconButton
        label={`Reservar para ${owner.name}`}
        onClick={() => open({ type: 'new-reservation', ownerId: owner.id })}
      >
        <CalendarPlus size={17} />
      </IconButton>
      <IconButton
        label={`Editar ${owner.name}`}
        onClick={() => open({ type: 'edit-owner', owner })}
      >
        <Pencil size={17} />
      </IconButton>
      <IconButton
        label={`Remover ${owner.name}`}
        disabled={isRemoving}
        onClick={() => void removeOwner(owner)}
      >
        <Trash2 size={17} />
      </IconButton>
    </RowActions>
  );
}
