import type { KeyboardEvent, MouseEvent } from 'react';

/**
 * A task card behaves as one big button, but it contains real buttons and a
 * link. Those must not also open the editor, so every inner control stops
 * propagation via `stopCardClick`.
 */
export function cardActivation(onActivate: () => void) {
  return {
    role: 'button' as const,
    tabIndex: 0,
    onClick: onActivate,
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onActivate();
      }
    },
  };
}

export const stopCardClick = {
  onClick: (e: MouseEvent) => e.stopPropagation(),
  onKeyDown: (e: KeyboardEvent) => e.stopPropagation(),
};
