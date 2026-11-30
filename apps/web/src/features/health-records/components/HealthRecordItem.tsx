import {
  NotebookPen,
  Pill,
  ShieldAlert,
  Stethoscope,
  Syringe,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import type { HealthRecord, HealthRecordType } from '@/api/types';
import { IconButton } from '@/components/ui/IconButton';
import { formatDate } from '@/lib/format';
import { healthRecordLabels } from '@/lib/labels';

const icons: Record<HealthRecordType, LucideIcon> = {
  VACCINE: Syringe,
  CONSULTATION: Stethoscope,
  MEDICATION: Pill,
  ALLERGY: ShieldAlert,
  OBSERVATION: NotebookPen,
};

interface HealthRecordItemProps {
  record: HealthRecord;
  onRemove: () => void;
}

export function HealthRecordItem({ record, onRemove }: HealthRecordItemProps) {
  const Icon = icons[record.type];
  const date = formatDate(record.recordedAt);
  return (
    <li className={`timeline__item timeline__item--${record.type.toLowerCase()}`}>
      <Icon size={16} aria-hidden />
      <div>
        <strong>{healthRecordLabels[record.type]}</strong> · <span className="muted">{date}</span>
        <p className="multiline">{record.description}</p>
      </div>
      <IconButton label={`Remover registro de ${date}`} onClick={onRemove}>
        <Trash2 size={14} />
      </IconButton>
    </li>
  );
}
