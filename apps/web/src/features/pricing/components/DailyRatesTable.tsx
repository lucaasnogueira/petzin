import type { DailyRate } from '@/api/types';
import { Badge } from '@/components/ui/Badge';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { hotelToday } from '@/lib/dates';
import { formatDate, formatMoney } from '@/lib/format';

/** Recebe os valores do mais recente para o mais antigo, como a API devolve. */
export function DailyRatesTable({ rates }: { rates: DailyRate[] }) {
  const today = hotelToday();
  const currentId = rates.find(({ validFrom }) => validFrom <= today)?.id;

  const columns: Array<Column<DailyRate>> = [
    { key: 'validFrom', header: 'Vigência', render: (rate) => formatDate(rate.validFrom) },
    {
      key: 'amount',
      header: 'Valor',
      align: 'numeric',
      render: (rate) => formatMoney(rate.amount),
    },
    {
      key: 'status',
      header: 'Situação',
      hideHeader: true,
      render: (rate) => {
        if (rate.id === currentId) return <Badge tone="success">Atual</Badge>;
        return rate.validFrom > today && <Badge tone="warning">Agendada</Badge>;
      },
    },
  ];
  return <DataTable columns={columns} rows={rates} />;
}
