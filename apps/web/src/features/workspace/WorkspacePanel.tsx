import { Maximize2 } from 'lucide-react';
import { lazy, Suspense, useRef } from 'react';
import { Link } from 'react-router';
import { useConfirm } from '@/components/ui/confirm-context';
import { Drawer } from '@/components/ui/Drawer';
import { Spinner } from '@/components/ui/Spinner';
import { FocusFirstField } from './FocusFirstField';
import type { Panel } from './workspace-context';

// Carregado na primeira abertura: as páginas continuam em chunks próprios.
const PanelContent = lazy(async () => ({
  default: (await import('./PanelContent')).PanelContent,
}));

const titles: Record<Panel['type'], string> = {
  owner: 'Tutor',
  pet: 'Pet',
  reservation: 'Reserva',
  'new-owner': 'Novo tutor',
  'edit-owner': 'Editar tutor',
  'new-pet': 'Novo pet',
  'edit-pet': 'Editar pet',
  breeds: 'Raças',
  'new-reservation': 'Nova reserva',
};

function fullPagePath(panel: Panel): string | undefined {
  if (panel.type === 'owner') return `/owners/${panel.id}`;
  if (panel.type === 'pet') return `/pets/${panel.id}`;
  return undefined;
}

function sizeOf(panel: Panel): 'md' | 'lg' | 'wide' {
  if (panel.type === 'new-reservation') return 'wide';
  return 'id' in panel ? 'lg' : 'md';
}

interface WorkspacePanelProps {
  panel: Panel;
  onClose: () => void;
  onCloseAll: () => void;
}

export function WorkspacePanel({ panel, onClose, onCloseAll }: WorkspacePanelProps) {
  const confirm = useConfirm();
  const dirty = useRef(false);
  const isDetail = 'id' in panel;
  const isForm = !isDetail && panel.type !== 'breeds';
  const fullPage = fullPagePath(panel);

  /** Esc, clique fora e "Fechar" não jogam fora o que foi digitado sem perguntar. */
  const requestClose = async () => {
    const discard =
      !dirty.current ||
      (await confirm({
        title: 'Descartar alterações',
        message: 'O que você preencheu neste painel ainda não foi salvo.',
        confirmLabel: 'Descartar',
      }));
    if (discard) onClose();
  };

  return (
    <Drawer
      title={titles[panel.type]}
      size={sizeOf(panel)}
      flush={isDetail || panel.type === 'new-reservation'}
      focusFirstField={!isDetail}
      onRequestClose={() => void requestClose()}
      onForcedClose={onClose}
      onEdit={() => {
        dirty.current = isForm;
      }}
      actions={
        fullPage && (
          <Link to={fullPage} className="drawer__link" onClick={onCloseAll}>
            <Maximize2 size={15} aria-hidden /> Página completa
          </Link>
        )
      }
    >
      <Suspense fallback={<Spinner />}>
        <PanelContent
          panel={panel}
          onClose={onClose}
          onSavedAndKept={() => {
            dirty.current = false;
          }}
        />
        {!isDetail && <FocusFirstField />}
      </Suspense>
    </Drawer>
  );
}
