import type { UseFormRegisterReturn } from 'react-hook-form';
import { HEALTH_RECORD_TYPES } from '@/api/types';
import { healthRecordLabels } from '@/lib/labels';
import { healthRecordIcons } from '../health-record-icons';

/** Todos os tipos à vista: um toque, sem abrir lista. */
export function HealthTypePicker({ registration }: { registration: UseFormRegisterReturn }) {
  return (
    <fieldset className="health-types" aria-label="Tipo">
      {HEALTH_RECORD_TYPES.map((type) => {
        const Icon = healthRecordIcons[type];
        return (
          <label key={type}>
            <input type="radio" value={type} {...registration} />
            <Icon size={16} aria-hidden /> {healthRecordLabels[type]}
          </label>
        );
      })}
    </fieldset>
  );
}
