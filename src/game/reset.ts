import { CONTRACTS } from '../levels/contracts/contract';
import { START as OPEN_DOORS } from '../sim/doors';
import * as bluebird from './bluebird';
import * as brightwater from './brightwater';
import { startOver as startCareer } from './career';
import * as cedar from './cedar';
import * as construction from './construction';
import { startAgain, useTown } from './district';
import * as fairview from './fairview';
import * as harbor from './harbor';
import * as keystone from './keystone';
import * as northline from './northline';
import * as pilot from './pilot';
import * as redwood from './redwood';
import {
  anotherMorning, callAgain, contractWork, meetAgain, newContract, newGame, newWeeks, nextCall, nextChange, nextDoors, nextHoliday, nextPart, nextPhones, nextRollout, nextTwice,
  restartFirm, restartWeek, setDoors, updateGame, useGame,
} from './store';
import * as summit from './summit';
import * as westbridge from './westbridge';

/**
 * Starting a job over, from any place in it. The same beginning comes again. What was finished stays finished, and
 * records, stars and hints stay. Screens with nothing of their own to start over have no entry.
 */

/** What is lost, in words of its own where it is more than the work in one job. */
export type Loses = 'work' | 'days' | 'city' | 'career';
export interface Reset {
  readonly loses: Loses;
  readonly run: () => void;
  /** Where the player begins again, when it is another screen. */
  readonly to?: string;
}

const work = (run: () => void): Reset => ({ loses: 'work', run });
const same = (again: (same: boolean) => void) => work(() => again(true));

const fromWeekStart: Reset = { loses: 'days', run: restartWeek, to: '#/frank/1' };

const resets: Readonly<Record<string, Reset>> = {
  // The two answers of this lesson are what passes it, so they stay. The screen itself begins again.
  '#/level/1': work(() => {}),
  '#/level/2': work(() => updateGame({ design: newGame.design, lastRun: null })),
  '#/level/3': work(() => updateGame({ context: newGame.context })),
  '#/level/4': work(() => updateGame({ library: newGame.library })),
  '#/level/5': work(() => updateGame({ agent: newGame.agent })),
  '#/level/6': work(() => updateGame({ evals: newGame.evals })),
  '#/morning': same(anotherMorning),
  '#/weeks': same(newWeeks),
  '#/yesterday': same(nextCall),
  '#/holiday': same(nextHoliday),
  '#/part': same(nextPart),
  '#/twice': same(nextTwice),
  '#/phones': same(nextPhones),
  '#/change': same(nextChange),
  '#/doors': work(() => {
    nextDoors(true);
    setDoors(OPEN_DOORS);
  }),
  '#/rollout': same(nextRollout),
  '#/frank/1': fromWeekStart,
  '#/frank/2': fromWeekStart,
  '#/frank/3': fromWeekStart,
  '#/frank/week': fromWeekStart,
  ...Object.fromEntries(CONTRACTS.map((id) => [`#/contract/${id}`, work(() => {
    const { contracts } = useGame.getState();
    updateGame({ contracts: { ...contracts, [id]: { ...newContract(id), best: contractWork(useGame.getState(), id).best } } });
  })])),
  '#/incident': same(callAgain),
  '#/deal': same(meetAgain),
  '#/firm': work(restartFirm),
  // Only the program that is open.
  '#/debug': work(() => {
    const { debug } = useGame.getState();
    updateGame({ debug: { ...debug, fixes: [], live: false, badDays: { ...debug.badDays, [debug.bug]: 0 } } });
  }),
  '#/district': { loses: 'city', run: () => startAgain(useTown.getState().city.seed) },
  '#/northline': same(northline.another),
  '#/construction': same(construction.another),
  '#/pilot': same(pilot.another),
  '#/brightwater': same(brightwater.another),
  '#/redwood': same(redwood.another),
  '#/summit': same(summit.another),
  '#/keystone': same(keystone.another),
  '#/westbridge': same(westbridge.another),
  '#/bluebird': same(bluebird.another),
  '#/harbor': same(harbor.another),
  '#/cedar': same(cedar.another),
  '#/fairview': same(fairview.another),
  '#/career': { loses: 'career', run: startCareer },
};
export const resetOf = (route: string): Reset | null => (Object.hasOwn(resets, route) ? resets[route]! : null);

/* What was finished stays finished */

export type State = 'new' | 'open' | 'done';
interface Client<S extends { readonly steps: readonly unknown[] }> {
  readonly subscribe: (listener: (now: S, before: S) => void) => () => void;
}
/** Remembers a finished client when its work is thrown away, by whichever button. */
function remember<S extends { readonly steps: readonly unknown[] }>(route: string, client: Client<S>, stateOf: (save: S) => State) {
  client.subscribe((now, before) => {
    if (now.steps.length > 0 || before.steps.length === 0 || stateOf(before) !== 'done') return;
    const { replayed } = useGame.getState();
    if (!replayed.includes(route)) updateGame({ replayed: [...replayed, route] });
  });
}
remember('#/northline', northline.useNorthline, northline.stateOf);
remember('#/construction', construction.useConstruction, construction.stateOf);
remember('#/pilot', pilot.usePilot, pilot.stateOf);
remember('#/brightwater', brightwater.useBrightwater, brightwater.stateOf);
remember('#/redwood', redwood.useRedwood, redwood.stateOf);
remember('#/summit', summit.useSummit, summit.stateOf);
remember('#/keystone', keystone.useKeystone, keystone.stateOf);
remember('#/westbridge', westbridge.useWestbridge, westbridge.stateOf);
remember('#/bluebird', bluebird.useBluebird, bluebird.stateOf);
remember('#/harbor', harbor.useHarbor, harbor.stateOf);
remember('#/cedar', cedar.useCedar, cedar.stateOf);
remember('#/fairview', fairview.useFairview, fairview.stateOf);
