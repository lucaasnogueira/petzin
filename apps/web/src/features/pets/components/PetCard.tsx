import { CalendarPlus, Pencil, Trash2 } from 'lucide-react';
import type { HealthRecord, Pet } from '@/api/types';
import { IdentityCard } from '@/components/domain/IdentityCard';
import { PhoneLink } from '@/components/domain/PhoneLink';
import { SpeciesIcon } from '@/components/domain/SpeciesIcon';
import { Button } from '@/components/ui/Button';
import { useHealthRecords } from '@/features/health-records/queries';
import { PanelLink } from '@/features/workspace/PanelLink';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { hotelToday } from '@/lib/dates';
import { formatAge, formatDate } from '@/lib/format';
import { speciesLabels } from '@/lib/labels';
import { useRemovePet } from '../use-remove-pet';

function allergyNotice(records: HealthRecord[] = []): string | undefined {
  const allergies = records.filter(({ type }) => type === 'ALLERGY');
  return allergies.length > 0
    ? `Atenção: ${allergies.map(({ description }) => description).join('; ')}`
    : undefined;
}

interface PetCardProps {
  pet: Pet;
  onRemoved: () => void;
}

export function PetCard({ pet, onRemoved }: PetCardProps) {
  const { open } = useWorkspace();
  const { removePet, isRemoving } = useRemovePet();
  const { data: records } = useHealthRecords(pet.id);
  const { owner, birthDate, notes } = pet;

  return (
    <IdentityCard
      media={<SpeciesIcon species={pet.species} size="lg" />}
      title={pet.name}
      subtitle={[speciesLabels[pet.species], pet.breed].filter(Boolean).join(', ')}
      notice={allergyNotice(records)}
      facts={[
        [
          'Tutor',
          <PanelLink type="owner" id={owner.id}>
            {owner.name}
          </PanelLink>,
        ],
        ['Contato', <PhoneLink phone={owner.phone} />],
        [
          'Nascimento',
          birthDate
            ? `${formatDate(birthDate)} (${formatAge(birthDate, hotelToday())})`
            : 'Não informado',
        ],
        ...(notes ? ([['Observações', notes]] as Array<[string, string]>) : []),
      ]}
      actions={
        <>
          <Button
            variant="accent"
            icon={<CalendarPlus size={18} aria-hidden />}
            onClick={() => open({ type: 'new-reservation', ownerId: owner.id, petIds: [pet.id] })}
          >
            Reservar
          </Button>
          <Button
            variant="ghost"
            icon={<Pencil size={16} aria-hidden />}
            onClick={() => open({ type: 'edit-pet', pet })}
          >
            Editar
          </Button>
          <Button
            variant="ghost"
            icon={<Trash2 size={16} aria-hidden />}
            loading={isRemoving}
            onClick={() => void removePet(pet, onRemoved)}
          >
            Remover
          </Button>
        </>
      }
    />
  );
}
