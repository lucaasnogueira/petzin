import { useRouteError } from 'react-router';
import { Button } from '../ui/Button';
import { ErrorAlert } from '../ui/ErrorAlert';

/** Última barreira: um erro de renderização não derruba o menu nem deixa a tela em branco. */
export function RouteErrorPage() {
  const error = useRouteError();
  return (
    <>
      <ErrorAlert error={error} title="Algo deu errado nesta página" />
      <Button variant="secondary" onClick={() => window.location.reload()}>
        Recarregar
      </Button>
    </>
  );
}
