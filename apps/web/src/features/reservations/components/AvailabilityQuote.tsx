import type { Availability } from '@/api/types';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { Spinner } from '@/components/ui/Spinner';
import { formatMoney, pluralize } from '@/lib/format';
import './AvailabilityQuote.css';

interface AvailabilityQuoteProps {
  availability: { data?: Availability; isFetching: boolean; error: unknown };
}

/** Resumo ao vivo do período escolhido: vagas e valor, antes de confirmar. */
export function AvailabilityQuote({
  availability: { data, isFetching, error },
}: AvailabilityQuoteProps) {
  if (error) return <ErrorAlert error={error} title="Período indisponível" />;
  if (!data) return isFetching ? <Spinner label="Verificando vagas..." /> : null;

  return (
    <div className={`quote quote--${data.available ? 'ok' : 'full'}`} aria-live="polite">
      <div>
        <span className="quote__label">Vagas no período</span>
        <strong>
          {data.available
            ? `${data.availableKennelsCount} de ${data.totalKennels} canis livres`
            : 'Hotel lotado nessas datas'}
        </strong>
      </div>
      <div>
        <span className="quote__label">
          {pluralize(data.nights, 'diária', 'diárias')} × {formatMoney(data.dailyRate)}
        </span>
        <strong className="quote__total">{formatMoney(data.estimatedTotal)}</strong>
        <span className="muted small">valor por canil, independente de 1 ou 2 pets</span>
      </div>
    </div>
  );
}
