import { useLayoutEffect, type RefObject } from 'react';

const GAP = 6;
const MARGIN = 12;
const MAX_HEIGHT = 320;
const MIN_WIDTH = 220;

/** Abre a lista na camada superior, colada ao campo: para baixo ou, sem espaço, para cima. */
export function useAnchoredPopover(
  isOpen: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  popoverRef: RefObject<HTMLElement | null>,
) {
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const popover = popoverRef.current;
    if (!isOpen || !anchor || !popover) return;

    const place = () => {
      const rect = anchor.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - GAP - MARGIN;
      const above = rect.top - GAP - MARGIN;
      const opensUp = below < MAX_HEIGHT / 2 && above > below;
      const width = Math.min(Math.max(rect.width, MIN_WIDTH), window.innerWidth - 2 * MARGIN);
      const left = Math.min(rect.left, window.innerWidth - width - MARGIN);
      Object.assign(popover.style, {
        width: `${width}px`,
        left: `${Math.max(left, MARGIN)}px`,
        maxHeight: `${Math.min(MAX_HEIGHT, opensUp ? above : below)}px`,
        top: opensUp ? 'auto' : `${rect.bottom + GAP}px`,
        bottom: opensUp ? `${window.innerHeight - rect.top + GAP}px` : 'auto',
      });
    };

    place();
    popover.showPopover?.();
    // `capture`: a rolagem que importa é a do painel, que não propaga até a janela.
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [isOpen, anchorRef, popoverRef]);
}
