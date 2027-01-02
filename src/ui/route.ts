import { useSyncExternalStore } from 'react';
import type { PlayableLevel } from '../game/store';
import type { ContractId } from '../levels/contracts/contract';
import type { Day } from '../levels/frank-week';

export type Route =
  | '#/client'
  | `#/level/${PlayableLevel}`
  | `#/report/${PlayableLevel}`
  | `#/frank/${Day}`
  | '#/frank/week'
  | `#/contract/${ContractId}`
  | '#/incident'
  | '#/deal'
  | '#/firm'
  | '#/debug'
  | '#/morning'
  | '#/weeks'
  | '#/yesterday'
  | '#/holiday'
  | '#/part'
  | '#/twice'
  | '#/phones'
  | '#/change'
  | '#/doors'
  | '#/rollout'
  | '#/quarter'
  | '#/district'
  | '#/northline'
  | '#/construction'
  | '#/pilot'
  | '#/brightwater'
  | '#/redwood'
  | '#/summit'
  | '#/keystone'
  | '#/westbridge'
  | '#/bluebird'
  | '#/harbor'
  | '#/cedar'
  | '#/fairview'
  | '#/career'
  | '#/trace'
  | '#/city'
  | '#/codex';

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};

/** The part of the address after "#", so the Back button of the browser works. */
export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash);
