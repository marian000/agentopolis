import type { KeyboardEvent } from 'react';
import type { Hands } from '../../map/quarter/rig';

/** The keys that move a 3D map. */
export function pressKey(event: KeyboardEvent, map: Hands | null, onHome: () => void): void {
  if (!map || event.metaKey || event.ctrlKey || event.altKey) return;
  const moves: Readonly<Record<string, () => void>> = {
    ArrowLeft: () => map.pan(-0.12, 0),
    ArrowRight: () => map.pan(0.12, 0),
    ArrowUp: () => map.pan(0, -0.12),
    ArrowDown: () => map.pan(0, 0.12),
    '+': () => map.zoom(0.85),
    '=': () => map.zoom(0.85),
    '-': () => map.zoom(1.18),
    q: () => map.rotate(-0.16),
    e: () => map.rotate(0.16),
    Home: onHome,
  };
  const move = moves[event.key];
  if (!move) return;
  event.preventDefault();
  move();
}
