import { useSyncExternalStore } from 'react';

export type Route =
  | '#/client'
  | '#/level/1'
  | '#/level/2'
  | '#/trace'
  | '#/report/1'
  | '#/report/2'
  | '#/city'
  | '#/codex';

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};

/** The part of the address after "#", so the Back button of the browser works. */
export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash);
