import { TextAreaField } from '@/components/ui/TextAreaField';
import { Section } from '@/components/ui/Section';
import type { ReservationFormState } from '../use-reservation-form';
import './NotesSection.css';

const SUGGESTIONS = ['Ração própria', 'Toma remédio', 'Dieta especial', 'Medo de barulho'];

export function NotesSection({ state }: { state: ReservationFormState }) {
  const { form, addNote } = state;
  return (
    <Section title="Algo que a equipe precisa saber?">
      <div className="note-chips">
        {SUGGESTIONS.map((note) => (
          <button key={note} type="button" onClick={() => addNote(note)}>
            {note}
          </button>
        ))}
      </div>
      <TextAreaField
        label="Observações"
        placeholder="Horários de remédio, manias, contato de emergência..."
        {...form.register('notes')}
        error={form.formState.errors.notes?.message}
      />
    </Section>
  );
}
