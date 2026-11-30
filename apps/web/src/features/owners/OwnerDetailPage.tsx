import { CalendarPlus, Pencil } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router';
import { BackLink } from '@/components/ui/BackLink';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { QueryState } from '@/components/ui/QueryState';
import { OwnerContactCard } from './components/OwnerContactCard';
import { OwnerForm } from './components/OwnerForm';
import { OwnerPetsCard } from './components/OwnerPetsCard';
import { OwnerReservationsCard } from './components/OwnerReservationsCard';
import { useOwner } from './queries';

export function OwnerDetailPage() {
  const ownerId = Number(useParams().ownerId);
  const owner = useOwner(ownerId);
  const [editing, setEditing] = useState(false);

  return (
    <QueryState query={owner}>
      {(data) => (
        <>
          <BackLink to="/owners">Tutores</BackLink>
          <PageHeader
            title={data.name}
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
                  to={`/reservations/new?ownerId=${data.id}`}
                  icon={<CalendarPlus size={16} aria-hidden />}
                >
                  Nova reserva
                </ButtonLink>
              </>
            }
          />

          <div className="grid grid--2">
            <OwnerContactCard owner={data} />
            <OwnerPetsCard owner={data} />
          </div>
          <OwnerReservationsCard ownerId={data.id} />

          <Modal open={editing} title="Editar tutor" onClose={() => setEditing(false)}>
            <OwnerForm owner={data} onSaved={() => setEditing(false)} />
          </Modal>
        </>
      )}
    </QueryState>
  );
}
