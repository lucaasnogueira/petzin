import { KennelDoor } from '@/components/domain/KennelDoor';

interface KennelChoiceProps {
  number: number;
  isFree: boolean;
  isChosen: boolean;
  onChoose: () => void;
}

export function KennelChoice({ number, isFree, isChosen, onChoose }: KennelChoiceProps) {
  const state = isChosen ? 'is-chosen' : !isFree && 'is-taken';
  return (
    <label
      className={`kennel-choice ${state || ''}`}
      title={isFree ? `Canil ${number}` : `Canil ${number}: ocupado no período`}
    >
      <input
        type="radio"
        name="kennel"
        aria-label={`Canil ${number}`}
        checked={isChosen}
        disabled={!isFree}
        onChange={onChoose}
      />
      <KennelDoor number={number} size="lg" status={isFree ? 'free' : 'inactive'} />
    </label>
  );
}
