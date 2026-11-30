import type { ReservationPhase } from '@/api/types';
import { FilterBar } from '@/components/ui/FilterBar';
import { InlineDateField } from '@/components/ui/InlineDateField';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { phaseLabels } from '@/lib/labels';

export interface ReservationFiltersValue {
  /** Vazio = todas. */
  phase: ReservationPhase | '';
  from: string;
  to: string;
}

const phaseOptions: Array<{ value: ReservationFiltersValue['phase']; label: string }> = [
  { value: '', label: 'Todas' },
  { value: 'IN_PROGRESS', label: phaseLabels.IN_PROGRESS },
  { value: 'UPCOMING', label: phaseLabels.UPCOMING },
  { value: 'FINISHED', label: phaseLabels.FINISHED },
  { value: 'CANCELLED', label: phaseLabels.CANCELLED },
];

interface ReservationFiltersProps {
  value: ReservationFiltersValue;
  onChange: (changes: Partial<ReservationFiltersValue>) => void;
}

export function ReservationFilters({ value, onChange }: ReservationFiltersProps) {
  return (
    <FilterBar>
      <SegmentedControl
        label="Filtrar por situação"
        options={phaseOptions}
        value={value.phase}
        onChange={(phase) => onChange({ phase })}
      />
      <InlineDateField label="De" value={value.from} onChange={(from) => onChange({ from })} />
      <InlineDateField label="Até" value={value.to} onChange={(to) => onChange({ to })} />
    </FilterBar>
  );
}
