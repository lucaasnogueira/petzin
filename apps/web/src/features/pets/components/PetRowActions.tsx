import { CalendarPlus, Pencil, Trash2 } from 'lucide-react';
import type { Pet } from '@/api/types';
import { IconButton } from '@/components/ui/IconButton';
import { RowActions } from '@/components/ui/RowActions';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { useRemovePet } from '../use-remove-pet';

export function PetRowActions({ pet }: { pet: Pet }) {
  const { open } = useWorkspace();
  const { removePet, isRemoving } = useRemovePet();
  return (
    <RowActions>
      <IconButton
        label={`Reservar para ${pet.name}`}
        onClick={() => open({ type: 'new-reservation', ownerId: pet.owner.id, petIds: [pet.id] })}
      >
        <CalendarPlus size={17} />
      </IconButton>
      <IconButton label={`Editar ${pet.name}`} onClick={() => open({ type: 'edit-pet', pet })}>
        <Pencil size={17} />
      </IconButton>
      <IconButton
        label={`Remover ${pet.name}`}
        disabled={isRemoving}
        onClick={() => void removePet(pet)}
      >
        <Trash2 size={17} />
      </IconButton>
    </RowActions>
  );
}
