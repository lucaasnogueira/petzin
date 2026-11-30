import { useCallback, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { ConfirmContext, type ConfirmOptions } from './confirm-context';
import { FormActions, FormStack } from './Form';
import { Modal } from './Modal';

interface PendingConfirmation extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

/** Diálogo de confirmação único da aplicação, aberto com `useConfirm()`. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingConfirmation | null>(null);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => setPending({ ...options, resolve })),
    [],
  );

  const answer = (confirmed: boolean) => {
    pending?.resolve(confirmed);
    setPending(null);
  };

  return (
    <ConfirmContext value={confirm}>
      {children}
      <Modal open={pending !== null} title={pending?.title ?? ''} onClose={() => answer(false)}>
        <FormStack>
          <p>{pending?.message}</p>
          <FormActions>
            <Button variant="secondary" onClick={() => answer(false)}>
              Voltar
            </Button>
            <Button variant="danger" onClick={() => answer(true)}>
              {pending?.confirmLabel}
            </Button>
          </FormActions>
        </FormStack>
      </Modal>
    </ConfirmContext>
  );
}
