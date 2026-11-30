import type { Reservation } from '@/api/types';
import { DataTable } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { ownerColumn, reservationColumns } from './reservation-columns';

interface ReservationsTableProps {
  reservations: Reservation[];
  hideOwner?: boolean;
}

/** Tabela reutilizada na lista geral, na página do tutor e no histórico do pet. */
export function ReservationsTable({ reservations, hideOwner = false }: ReservationsTableProps) {
  if (reservations.length === 0) return <EmptyState title="Nenhuma reserva" />;
  return (
    <DataTable
      columns={hideOwner ? reservationColumns.filter((c) => c !== ownerColumn) : reservationColumns}
      rows={reservations}
      isMuted={({ status }) => status === 'CANCELLED'}
    />
  );
}
