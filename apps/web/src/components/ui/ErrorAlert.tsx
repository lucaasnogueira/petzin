import { ApiError } from '@/api/http';
import { Alert } from './Alert';

interface ErrorAlertProps {
  error: unknown;
  title?: string;
}

/** Exibe qualquer erro; para ApiError mostra o detalhe da API e o requestId para suporte. */
export function ErrorAlert({ error, title = 'Não foi possível concluir' }: ErrorAlertProps) {
  if (!error) return null;
  const apiError = error instanceof ApiError ? error : undefined;
  const detail = error instanceof Error ? error.message : 'Erro inesperado.';
  const fieldMessages = (apiError?.fieldErrors ?? []).flatMap(({ messages }) => messages);

  return (
    <Alert tone="error">
      <strong>{title}</strong>
      <p>{detail}</p>
      {fieldMessages.length > 0 && (
        <ul>
          {fieldMessages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
      {apiError?.requestId && (
        <small className="muted">Código para suporte: {apiError.requestId}</small>
      )}
    </Alert>
  );
}
