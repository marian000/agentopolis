import type { Has, Stop, Visit } from './contract';

export type CapacityOption = 'again' | 'pause' | 'backup' | 'queue' | 'slow' | 'undo' | 'trace';
export type Moment = 'calm' | 'busy' | 'group' | 'down';
export type CapacityOutcome =
  | 'right' | 'silent' | 'refused' | 'stampede' | 'paused' | 'backup' | 'queued' | 'gave-up'
  | 'broken' | 'few' | 'undone' | 'undone-fast';

/** `busy` and `down` are the model's fault, `group` is a mistake in the new version. From outside they look the same. */
export function capacityVisit(has: Has<CapacityOption>, moment: Moment): Visit<CapacityOutcome> {
  const start: Stop[] = has('slow') ? [0] : [];
  const stops: Stop[] = [...start, 1];
  if (moment === 'calm') return { stops, outcome: 'right' };
  if (moment === 'group') {
    if (has('undo')) return { stops, outcome: has('trace') ? 'undone-fast' : 'undone' };
    if (has('slow')) return { stops, outcome: 'few' };
    return { stops, outcome: has('trace') ? 'broken' : 'silent' };
  }
  // The program tries again first, and only then goes somewhere else.
  // A busy model has room again after a few seconds. One that is down does not.
  if (moment === 'busy' && has('pause')) return { stops, outcome: 'paused' };
  if (has('backup')) return { stops: [...stops, 3], outcome: 'backup' };
  if (has('queue')) return { stops: [...stops, 2], outcome: 'queued' };
  if (has('again')) return { stops, outcome: 'stampede' };
  if (has('pause')) return { stops, outcome: 'gave-up' };
  return { stops, outcome: has('trace') ? 'refused' : 'silent' };
}
