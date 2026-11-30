import { CalendarPlus, Pencil } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router';
import { SpeciesAndBreed } from '@/components/domain/SpeciesAndBreed';
import { SpeciesIcon } from '@/components/domain/SpeciesIcon';
import { BackLink } from '@/components/ui/BackLink';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { QueryState } from '@/components/ui/QueryState';
import { HealthRecordsCard } from '../health-records/components/HealthRecordsCard';
import { PetForm } from './components/PetForm';
import { PetInfoCard } from './components/PetInfoCard';
import { PetReservationsCard } from './components/PetReservationsCard';
import { usePet } from './queries';

export function PetDetailPage() {
  const petId = Number(useParams().petId);
  const pet = usePet(petId);
  const [editing, setEditing] = useState(false);

  return (
    <QueryState query={pet}>
      {(data) => (
        <>
          <BackLink to="/pets">Pets</BackLink>
          <PageHeader
            title={data.name}
            subtitle={
              <span className="with-icon">
                <SpeciesIcon species={data.species} />
                <span>
                  <SpeciesAndBreed pet={data} />
                </span>
              </span>
            }
            actions={
              <>
                <Button
                  variant="secondary"
                  icon={<Pencil size={16} aria-hidden />}
                  onClick={() => setEditing(true)}
                >
                  Editar
                </Button>
                <ButtonLink
                  to={`/reservations/new?ownerId=${data.owner.id}&petId=${data.id}`}
                  icon={<CalendarPlus size={16} aria-hidden />}
                >
                  Reservar
                </ButtonLink>
              </>
            }
          />

          <div className="grid grid--2">
            <PetInfoCard pet={data} />
            <HealthRecordsCard petId={data.id} />
          </div>
          <PetReservationsCard petId={data.id} />

          <Modal open={editing} title={`Editar ${data.name}`} onClose={() => setEditing(false)}>
            <PetForm pet={data} onSaved={() => setEditing(false)} />
          </Modal>
        </>
      )}
    </QueryState>
  );
}
