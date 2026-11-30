import { CalendarPlus, PawPrint } from 'lucide-react';
import type { Owner, Pet } from '@/api/types';
import { SpeciesIcon } from '@/components/domain/SpeciesIcon';
import { IconButton } from '@/components/ui/IconButton';
import { InitialsAvatar } from '@/components/ui/InitialsAvatar';
import { formatPhone } from '@/lib/format';
import { QuickAddRow } from './QuickAddRow';
import { useWorkspace } from './workspace-context';

interface QuickAddResultsProps {
  pets: Pet[];
  owners: Owner[];
}

export function QuickAddResults({ pets, owners }: QuickAddResultsProps) {
  const { open } = useWorkspace();
  return (
    <>
      {pets.length > 0 && (
        <section className="command__group">
          <h2>Pets</h2>
          {pets.map((pet) => (
            <QuickAddRow
              key={pet.id}
              media={<SpeciesIcon species={pet.species} />}
              title={pet.name}
              description={`Tutor: ${pet.owner.name}`}
              onSelect={() => open({ type: 'pet', id: pet.id })}
              actions={
                <IconButton
                  label={`Reservar para ${pet.name}`}
                  onClick={() =>
                    open({ type: 'new-reservation', ownerId: pet.owner.id, petIds: [pet.id] })
                  }
                >
                  <CalendarPlus size={18} />
                </IconButton>
              }
            />
          ))}
        </section>
      )}
      {owners.length > 0 && (
        <section className="command__group">
          <h2>Tutores</h2>
          {owners.map((owner) => (
            <QuickAddRow
              key={owner.id}
              media={<InitialsAvatar name={owner.name} />}
              title={owner.name}
              description={formatPhone(owner.phone)}
              onSelect={() => open({ type: 'owner', id: owner.id })}
              actions={
                <>
                  <IconButton
                    label={`Novo pet de ${owner.name}`}
                    onClick={() => open({ type: 'new-pet', ownerId: owner.id })}
                  >
                    <PawPrint size={18} />
                  </IconButton>
                  <IconButton
                    label={`Reservar para ${owner.name}`}
                    onClick={() => open({ type: 'new-reservation', ownerId: owner.id })}
                  >
                    <CalendarPlus size={18} />
                  </IconButton>
                </>
              }
            />
          ))}
        </section>
      )}
    </>
  );
}
