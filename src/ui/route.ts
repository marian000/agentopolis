import { useSyncExternalStore } from 'react';
import type { PlayableLevel } from '../game/store';

export type Route =
  | '#/client'
  | `#/level/${PlayableLevel}`
  | `#/report/${PlayableLevel}`
  | '#/trace'
  | '#/city'
  | '#/codex';

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};

/** The part of the address after "#", so the Back button of the browser works. */
export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash);
