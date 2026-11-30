import { useNavigate, useSearchParams } from 'react-router';
import { BackLink } from '@/components/ui/BackLink';
import { PageHeader } from '@/components/ui/PageHeader';
import { ReservationForm } from './components/ReservationForm';

export function NewReservationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  return (
    <>
      <BackLink to="/reservations">Reservas</BackLink>
      <PageHeader
        title="Nova reserva"
        subtitle="Um canil por reserva, com até 2 cachorros do mesmo tutor."
      />
      <ReservationForm
        initialOwnerId={Number(searchParams.get('ownerId')) || undefined}
        initialPetId={Number(searchParams.get('petId')) || undefined}
        onCreated={(reservation) => void navigate(`/owners/${reservation.owner.id}`)}
      />
    </>
  );
}
