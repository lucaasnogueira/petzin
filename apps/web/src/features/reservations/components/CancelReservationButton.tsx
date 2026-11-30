import { Ban } from 'lucide-react';
import type { Reservation } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { useConfirm } from '@/components/ui/confirm-context';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage } from '@/lib/error-message';
import { formatDate, joinNames } from '@/lib/format';
import { useCancelReservation } from '../queries';

export function CancelReservationButton({ reservation }: { reservation: Reservation }) {
  const notify = useToast();
  const confirm = useConfirm();
  const cancel = useCancelReservation();

  const handleCancel = async () => {
    const { id, pets, checkIn, checkOut } = reservation;
    const confirmed = await confirm({
      title: 'Cancelar reserva',
      message: `Cancelar a reserva de ${joinNames(pets)} (${formatDate(checkIn)} a ${formatDate(checkOut)})? O canil será liberado.`,
      confirmLabel: 'Cancelar reserva',
    });
    if (!confirmed) return;
    cancel.mutate(id, {
      onError: (error) => notify(errorMessage(error, 'Falha ao cancelar.'), 'error'),
      onSuccess: () => notify('Reserva cancelada e canil liberado.'),
    });
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      icon={<Ban size={14} aria-hidden />}
      loading={cancel.isPending}
      onClick={() => void handleCancel()}
    >
      Cancelar
    </Button>
  );
}
