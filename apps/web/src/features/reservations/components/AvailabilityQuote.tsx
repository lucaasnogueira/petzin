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
      <span className="quote__status">
        {data.available
          ? `${data.availableKennelsCount} de ${data.totalKennels} canis livres`
          : 'Hotel lotado nessas datas'}
      </span>
      <strong key={data.estimatedTotal} className="quote__total ticket__stamp">
        {formatMoney(data.estimatedTotal)}
      </strong>
      <span className="quote__row small">
        <span>
          {pluralize(data.nights, 'diária', 'diárias')} × {formatMoney(data.dailyRate)}
        </span>
        <span>1 ou 2 pets, mesmo valor</span>
      </span>
    </div>
  );
}
