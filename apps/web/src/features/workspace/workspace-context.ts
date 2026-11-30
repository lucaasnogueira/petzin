import { createContext, useContext } from 'react';
import type { CalendarDate, Owner, OwnerDetail, Pet, Species } from '@/api/types';

/** O que pode ser aberto por cima de qualquer tela. */
export type Panel =
  | { type: 'owner'; id: number }
  | { type: 'pet'; id: number }
  | { type: 'reservation'; id: number }
  | { type: 'new-owner'; name?: string; onCreated?: (owner: OwnerDetail) => void }
  | { type: 'edit-owner'; owner: Owner }
  | { type: 'new-pet'; ownerId?: number; name?: string; onCreated?: (pet: Pet) => void }
  | { type: 'edit-pet'; pet: Pet }
  | { type: 'breeds'; species?: Species }
  | {
      type: 'new-reservation';
      ownerId?: number;
      petIds?: number[];
      checkIn?: CalendarDate;
      kennelId?: number;
    };

interface Workspace {
  /** Empilha um painel; o que estava aberto continua como estava embaixo. */
  open: (panel: Panel) => void;
  /** Busca geral e menu de criação (Ctrl+K). */
  openQuickAdd: () => void;
}

export const WorkspaceContext = createContext<Workspace | null>(null);

export function useWorkspace(): Workspace {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error('useWorkspace precisa estar dentro de <WorkspaceProvider>');
  return workspace;
}
