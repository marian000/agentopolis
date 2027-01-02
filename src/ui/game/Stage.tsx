import { lazy, Suspense, useState } from 'react';
import type { Site } from '../../map/site/site';

/** The names over a scene. Only what a player can do something with has one. */
export type Tags<Id extends string = string> = Readonly<Partial<Record<Id, { readonly name: string; readonly isPerson?: boolean }>>>;
export interface StageProps {
  readonly site: Site;
  readonly tags: Tags;
  /** Where the work is now, or null to show everything. */
  readonly place: string | null;
  readonly hour: number;
  /** Everybody is in the meeting room, so nobody can be called at a desk. */
  readonly isMeeting: boolean;
  /** How many pixels on the right the work covers. */
  readonly cover: number;
  /** And how many at the bottom, more than the bar covers at the top. */
  readonly under: number;
  /** What a click on a place does, or nothing when no place can be chosen now. */
  readonly onPick: ((place: string) => void) | undefined;
}
const Scene = lazy(() => import('./Scene'));

/** The client's workplace behind the work. Without 3D graphics it stays a plain wall: every place has a button below it too. */
export function Stage(props: StageProps) {
  const [hasFailed, setFailed] = useState(false);
  return (
    <div className="nlg-stage">
      {!hasFailed && <Suspense fallback={null}><Scene {...props} onFail={() => setFailed(true)} /></Suspense>}
    </div>
  );
}
