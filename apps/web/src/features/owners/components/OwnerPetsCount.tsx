import { Plus } from 'lucide-react';
import type { Owner } from '@/api/types';
import { IconButton } from '@/components/ui/IconButton';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { pluralize } from '@/lib/format';

export function OwnerPetsCount({ owner }: { owner: Owner }) {
  const { open } = useWorkspace();
  return (
    <span className="with-icon">
      {pluralize(owner.petsCount, 'pet', 'pets')}
      <IconButton
        label={`Novo pet de ${owner.name}`}
        onClick={() => open({ type: 'new-pet', ownerId: owner.id })}
      >
        <Plus size={17} />
      </IconButton>
    </span>
  );
}
