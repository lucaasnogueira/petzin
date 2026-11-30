import { PhoneLink } from '@/components/domain/PhoneLink';
import { InitialsAvatar } from '@/components/ui/InitialsAvatar';
import { ProfileLayout } from '@/components/ui/ProfileLayout';
import { QueryState } from '@/components/ui/QueryState';
import { Section } from '@/components/ui/Section';
import { PetList } from '@/features/pets/components/PetList';
import { PanelLink } from '@/features/workspace/PanelLink';
import { useReservation } from '../queries';
import { ReservationCard } from './ReservationCard';
import { StayDates } from './StayDates';

export function ReservationPanel({ reservationId }: { reservationId: number }) {
  const reservation = useReservation(reservationId);

  return (
    <QueryState query={reservation}>
      {(data) => (
        <ProfileLayout card={<ReservationCard reservation={data} />}>
          <Section title="Estadia">
            <StayDates {...data} />
          </Section>
          <Section title="Pets">
            <PetList pets={data.pets} />
          </Section>
          <Section title="Tutor">
            <div className="with-icon">
              <InitialsAvatar name={data.owner.name} />
              <span>
                <PanelLink type="owner" id={data.owner.id}>
                  {data.owner.name}
                </PanelLink>
                <br />
                <span className="small">
                  <PhoneLink phone={data.owner.phone} />
                </span>
              </span>
            </div>
          </Section>
          {data.notes && (
            <Section title="Observações">
              <p className="multiline">{data.notes}</p>
            </Section>
          )}
        </ProfileLayout>
      )}
    </QueryState>
  );
}
