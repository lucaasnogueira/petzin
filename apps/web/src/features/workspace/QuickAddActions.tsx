import { CalendarPlus, ListPlus, PawPrint, UserPlus, type LucideIcon } from 'lucide-react';
import { QuickAddRow } from './QuickAddRow';
import { useWorkspace, type Panel } from './workspace-context';

interface Action {
  icon: LucideIcon;
  title: string;
  description: string;
  panel: Panel;
}

/** Tudo que dá para criar. O texto buscado vira o nome do novo cadastro. */
function actionsFor(name: string): Action[] {
  const suffix = name && `: ${name}`;
  const reservation: Action = {
    icon: CalendarPlus,
    title: 'Nova reserva',
    description: 'Tutor e pets podem ser criados no caminho',
    panel: { type: 'new-reservation' },
  };
  const owner: Action = {
    icon: UserPlus,
    title: `Novo tutor${suffix}`,
    description: 'Com um ou mais pets de uma vez',
    panel: { type: 'new-owner', name },
  };
  const pet: Action = {
    icon: PawPrint,
    title: `Novo pet${suffix}`,
    description: 'Para um tutor já cadastrado',
    panel: { type: 'new-pet', name },
  };
  const breeds: Action = {
    icon: ListPlus,
    title: 'Raças',
    description: 'Adicione várias de uma vez, renomeie ou remova',
    panel: { type: 'breeds' },
  };
  return name ? [owner, pet] : [reservation, owner, pet, breeds];
}

export function QuickAddActions({ name }: { name: string }) {
  const { open } = useWorkspace();
  return (
    <section className="command__group">
      <h2>Criar</h2>
      {actionsFor(name).map(({ icon: Icon, title, description, panel }) => (
        <QuickAddRow
          key={panel.type}
          media={
            <span className="command__icon">
              <Icon size={18} aria-hidden />
            </span>
          }
          title={title}
          description={description}
          onSelect={() => open(panel)}
        />
      ))}
    </section>
  );
}
