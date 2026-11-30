import type { Pet } from '@/api/types';
import { useConfirm } from '@/components/ui/confirm-context';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage } from '@/lib/error-message';
import { useDeletePet } from './queries';

/** Remover com confirmação, usado na tabela e no detalhe. */
export function useRemovePet() {
  const confirm = useConfirm();
  const notify = useToast();
  const deletePet = useDeletePet();

  const removePet = async (pet: Pet, onRemoved?: () => void) => {
    const confirmed = await confirm({
      title: 'Remover pet',
      message: `Remover ${pet.name} e o histórico de saúde? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Remover',
    });
    if (!confirmed) return;
    deletePet.mutate(pet.id, {
      onSuccess: () => {
        notify('Pet removido.');
        onRemoved?.();
      },
      onError: (error) => notify(errorMessage(error, 'Falha ao remover o pet.'), 'error'),
    });
  };

  return { removePet, isRemoving: deletePet.isPending };
}
