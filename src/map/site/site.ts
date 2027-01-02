import type { Mesher } from '../quarter/mesher';
import type { Block, CameraSpot, Sign } from '../quarter/rig';

/** A client's workplace, as data: what stands in it, where the work happens and who moves. Nothing here may know a fact of the game. */

export interface Spot {
  readonly x: number;
  readonly z: number;
  /** Where it looks: 0 is east, a quarter turn is south. */
  readonly angle: number;
  readonly y?: number;
}
export interface SitePlace {
  /** What a finger has to hit. Its top is also where the name floats. */
  readonly block: Block;
  /** Where the camera goes when the player works there. */
  readonly look: CameraSpot;
}
/** Something that stands or moves in several copies. `at` always gives the same number of spots. `isMeeting` is true while everybody is in the meeting room. */
export interface Copies {
  readonly shape: () => Mesher;
  readonly colors: readonly string[];
  readonly at: (time: number, isMeeting: boolean) => readonly Spot[];
}
export interface Site<Id extends string = string> {
  readonly places: Readonly<Record<Id, SitePlace>>;
  readonly home: CameraSpot;
  readonly signs: readonly Sign[];
  readonly shape: () => Mesher;
  readonly copies: readonly Copies[];
  /** The ways of the people who walk, for the tests, with the things that nobody can walk through: west, north, east, south. */
  readonly walks: readonly (readonly (readonly [number, number])[])[];
  readonly solid: readonly (readonly [number, number, number, number])[];
}

/** How wide the camera sees, in degrees, from top to bottom. */
export const FIELD = 30;
/** The shape of picture that the places are composed for. A narrower one is seen from farther away. */
const COMPOSED = 1.15;
/** The same look, from as far away as a narrow picture needs. `aspect` is of the part that no panel covers. */
export const fitLook = (look: CameraSpot, aspect: number): CameraSpot => ({ ...look, distance: look.distance * Math.max(1, COMPOSED / aspect) });

/** The hour on the clock when this share of the time is used up: from the morning to the late afternoon. */
export const dayHour = (share: number): number => 9.6 + Math.max(0, Math.min(1, share)) * 7.2;
