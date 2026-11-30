import { CalendarPlus, Plus } from 'lucide-react';
import type { OwnerDetail } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Section } from '@/components/ui/Section';
import { PetList } from '@/features/pets/components/PetList';
import { useWorkspace } from '@/features/workspace/workspace-context';

export function OwnerPetsSection({ owner }: { owner: OwnerDetail }) {
  const { open } = useWorkspace();
  return (
    <Section
      title="Pets"
      actions={
        <Button
          size="sm"
          variant="secondary"
          icon={<Plus size={14} aria-hidden />}
          onClick={() => open({ type: 'new-pet', ownerId: owner.id })}
        >
          Adicionar pet
        </Button>
      }
    >
      {owner.pets.length === 0 ? (
        <EmptyState title="Nenhum pet cadastrado" />
      ) : (
        <PetList
          pets={owner.pets}
          renderAction={(pet) => (
            <IconButton
              label={`Reservar para ${pet.name}`}
              onClick={() => open({ type: 'new-reservation', ownerId: owner.id, petIds: [pet.id] })}
            >
              <CalendarPlus size={17} />
            </IconButton>
          )}
        />
      )}
    </Section>
  );
}
