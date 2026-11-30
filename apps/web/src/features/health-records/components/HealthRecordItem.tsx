import { Trash2 } from 'lucide-react';
import type { HealthRecord } from '@/api/types';
import { IconButton } from '@/components/ui/IconButton';
import { formatDate } from '@/lib/format';
import { healthRecordLabels } from '@/lib/labels';
import { healthRecordIcons } from '../health-record-icons';

interface HealthRecordItemProps {
  record: HealthRecord;
  onRemove: () => void;
}

export function HealthRecordItem({ record, onRemove }: HealthRecordItemProps) {
  const Icon = healthRecordIcons[record.type];
  const date = formatDate(record.recordedAt);
  return (
    <li className={`timeline__item timeline__item--${record.type.toLowerCase()}`}>
      <span className="timeline__icon">
        <Icon size={18} aria-hidden />
      </span>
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
