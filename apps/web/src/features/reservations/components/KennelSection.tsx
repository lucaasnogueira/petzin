import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { SearchInput } from '@/components/ui/SearchInput';
import { useKennels } from '@/features/kennels/queries';
import { Section } from '@/components/ui/Section';
import type { ReservationFormState } from '../use-reservation-form';
import { KennelChoice } from './KennelChoice';
import './KennelSection.css';

/** Acima disso, achar o canil no olho fica lento. */
const LONG_LIST = 30;

export function KennelSection({ state }: { state: ReservationFormState }) {
  const { kennelId, availability, chooseKennel } = state;
  const kennels = useKennels();
  const [search, setSearch] = useState('');
  const free = availability.data?.availableKennels ?? [];
  const freeIds = new Set(free.map(({ id }) => id));
  // Ocupados também aparecem, apagados: o mapa fica igual ao do painel.
  const taken = (kennels.data ?? []).filter(({ id, active }) => active && !freeIds.has(id));
  const all = [...free, ...taken].sort((a, b) => a.number - b.number);
  const isLong = all.length > LONG_LIST;
  const visible = isLong
    ? all.filter(({ number }) => String(number).startsWith(search.trim()))
    : all;

  return (
    <Section title="Em qual canil?">
      {isLong && (
        <SearchInput
          label="Buscar canil"
          placeholder="Número do canil"
          value={search}
          onChange={setSearch}
        />
      )}
      <fieldset className="kennel-choices" aria-label="Canil">
        <label
          className={`kennel-choice kennel-choice--auto ${kennelId === '' ? 'is-chosen' : ''}`}
        >
          <input
            type="radio"
            name="kennel"
            checked={kennelId === ''}
            onChange={() => chooseKennel('')}
          />
          <Sparkles size={22} aria-hidden />
          <span>
            <strong>Escolher por mim</strong>
            <span className="muted small">O sistema usa o primeiro canil livre</span>
          </span>
        </label>
        {visible.map(({ id, number }) => (
          <KennelChoice
            key={id}
            number={number}
            isFree={freeIds.has(id)}
            isChosen={kennelId === String(id)}
            onChoose={() => chooseKennel(String(id))}
          />
        ))}
      </fieldset>
    </Section>
  );
}
