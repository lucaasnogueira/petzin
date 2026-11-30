import type { Reservation } from '@/api/types';
import { DataTable } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { reservationColumns } from './reservation-columns';

interface ReservationsTableProps {
  reservations: Reservation[];
}

/** Tabela da lista geral e do painel. */
export function ReservationsTable({ reservations }: ReservationsTableProps) {
  if (reservations.length === 0) return <EmptyState title="Nenhuma reserva" />;
  return (
    <DataTable
      columns={reservationColumns}
      rows={reservations}
      isMuted={({ status }) => status === 'CANCELLED'}
    />
  );
}
