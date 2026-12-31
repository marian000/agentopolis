import { practice } from '../levels/practice';
import { road, type Stop, type StopId } from '../levels/road';
import { isPassed } from './progress';
import { answerPhone, packBags, useGame, type Progress } from './store';
import { callOf } from './yesterday';

/** What follows from the save: where the player is on the road. Nothing here is saved, except the stops put off. */

/** An episode is over when it ended, also when it ended badly. How well it went is another matter. */
export function isDone(game: Progress, stop: Stop): boolean {
  switch (stop.id) {
    case 'morning':
      return game.morning.solved.length > 0 || game.morning.live || game.morning.bad > 0 || game.replayed.includes('morning');
    case 'weeks':
      return game.weeks.finished > 0;
    case 'yesterday':
      return game.yesterday.finished > 0;
    case 'holiday':
      return game.holiday.finished > 0;
    case 'part':
      return game.part.finished > 0;
    case 'twice':
      return game.twice.finished > 0;
    case 'phones':
      return game.phones.finished > 0;
    case 'change':
      return game.change.finished > 0;
    case 'doors':
      return game.doors.finished > 0;
    case 'rollout':
      return game.rollout.finished > 0;
    default:
      return isPassed(game, stop.level);
  }
}

/** The first stop that is not done. Those put off come back at the end. Null when the road is done. */
export function nextStop(game: Progress): Stop | null {
  const open = road.filter((stop) => !isDone(game, stop));
  return open.find(({ id }) => !game.later.includes(id)) ?? open[0] ?? null;
}

/** Putting off the last stop that is left would change nothing. */
export const canWait = (game: Progress, stop: Stop) =>
  road.some((one) => one.id !== stop.id && !isDone(game, one) && !game.later.includes(one.id));

/** What a screen belongs to: a stop on the road, practice, or nothing. A lesson keeps its brief, its trace and its report. */
export function placeOf(address: string): Stop | 'practice' | null {
  const [, name, part] = address.split('/');
  if (name === 'frank' || practice.some(({ id }) => id === (name === 'contract' ? part : name))) return 'practice';
  const level = name === 'client' || name === 'trace' ? 2 : name === 'level' || name === 'report' ? Number(part) : null;
  return road.find((stop) => ('level' in stop ? stop.level === level : stop.id === name)) ?? null;
}

export const putOff = (id: StopId) => useGame.setState(({ later }) => (later.includes(id) ? {} : { later: [...later, id] }));

/** The client’s questions come before the router, but only once. */
export function doorOf(game: Progress, stop: Stop) {
  if (stop.id === 'router') return isPassed(game, 2) || game.facts.length > 0 ? '#/level/2' : '#/client';
  return 'level' in stop ? (`#/level/${stop.level}` as const) : (`#/${stop.id}` as const);
}

/** The firm travels with the player: into the call from the first weeks, and on holiday from the call. Work that has begun stays. */
export function enter(stop: Stop) {
  const { yesterday, holiday } = useGame.getState();
  if (stop.id === 'yesterday' && yesterday.steps.length === 0) answerPhone();
  if (stop.id === 'holiday' && holiday.steps.length === 0 && callOf(yesterday).result) packBags();
}
