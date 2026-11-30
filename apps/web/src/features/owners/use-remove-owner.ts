import type { Owner } from '@/api/types';
import { useConfirm } from '@/components/ui/confirm-context';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage } from '@/lib/error-message';
import { useDeleteOwner } from './queries';

/** Remover com confirmação, usado na tabela e no detalhe. */
export function useRemoveOwner() {
  const confirm = useConfirm();
  const notify = useToast();
  const deleteOwner = useDeleteOwner();

  const removeOwner = async (owner: Owner, onRemoved?: () => void) => {
    const confirmed = await confirm({
      title: 'Remover tutor',
      message: `Remover ${owner.name}? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Remover',
    });
    if (!confirmed) return;
    deleteOwner.mutate(owner.id, {
      onSuccess: () => {
        notify('Tutor removido.');
        onRemoved?.();
      },
      onError: (error) => notify(errorMessage(error, 'Falha ao remover o tutor.'), 'error'),
    });
  };

  return { removeOwner, isRemoving: deleteOwner.isPending };
}
