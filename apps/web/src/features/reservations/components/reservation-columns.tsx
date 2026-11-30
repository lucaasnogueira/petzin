import { Link } from 'react-router';
import type { Reservation } from '@/api/types';
import { PhaseBadge } from '@/components/domain/PhaseBadge';
import type { Column } from '@/components/ui/DataTable';
import { formatDate, formatMoney, pluralize } from '@/lib/format';
import { CancelReservationButton } from './CancelReservationButton';
import { ReservationPets } from './ReservationPets';

export const ownerColumn: Column<Reservation> = {
  key: 'owner',
  header: 'Tutor',
  render: ({ owner }) => <Link to={`/owners/${owner.id}`}>{owner.name}</Link>,
};

export const reservationColumns: Array<Column<Reservation>> = [
  { key: 'id', header: '#', render: ({ id }) => <span className="muted">{id}</span> },
  {
    key: 'period',
    header: 'Período',
    render: ({ checkIn, checkOut, nights }) => (
      <>
        {formatDate(checkIn)} → {formatDate(checkOut)}
        <div className="muted small">{pluralize(nights, 'diária', 'diárias')}</div>
      </>
    ),
  },
  {
    key: 'pets',
    header: 'Pets',
    render: (reservation) => <ReservationPets reservation={reservation} />,
  },
  ownerColumn,
  { key: 'kennel', header: 'Canil', render: ({ kennel }) => kennel.number },
  {
    key: 'total',
    header: 'Valor',
    align: 'numeric',
    render: ({ totalAmount }) => formatMoney(totalAmount),
  },
  { key: 'phase', header: 'Situação', render: ({ phase }) => <PhaseBadge phase={phase} /> },
  {
    key: 'actions',
    header: 'Ações',
    hideHeader: true,
    render: (reservation) =>
      reservation.phase === 'UPCOMING' && <CancelReservationButton reservation={reservation} />,
  },
];
