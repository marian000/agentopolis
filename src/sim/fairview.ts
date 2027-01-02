import { createRandom } from './random';

/**
 * Fairview Title, the first short case: a program read 40,000 old deeds, and two of them are wrong in the register. The
 * player compares paper, scan and register, asks for up to four more deeds, and says what happened to the backs.
 *
 * The program reads every image that it gets correctly, so the register never says more than the scan. What was lost is
 * computed from the setting of the scanner and from what is written on the back. `storiesLeft` says what somebody can
 * still believe who has seen the same deeds. Only `lostIn`, `resultOf` and the ending know the truth.
 */

export const SCANNERS = [0, 1, 2] as const;
/** Half-days, from Monday morning to Thursday afternoon. One crate holds what one scanner did in one of them. */
export const TIMES = [0, 1, 2, 3, 4, 5, 6, 7] as const;
export const CRATES = SCANNERS.length * TIMES.length;
export const ASKS = 4, KEEP = 6;
/** Deeds in one crate with a clause on the back, and the days that one crate takes Walt when it is scanned again by hand. */
export const PENCIL = 9, INK = 12, DAYS = 2;
export const RUNS = 48;

export type Back = 'pencil' | 'ink' | 'nothing';
export type Front = 'typed' | 'hand';
/** What the player can describe to Walt. */
export interface Want { readonly scanner: number; readonly time: number; readonly back: Back; readonly front: Front }
export const TRAITS = ['back', 'scanner', 'time', 'front'] as const;
export type Trait = (typeof TRAITS)[number];
export interface Deed extends Want {
  readonly no: number;
  /** Images in the file: the front alone, or both sides. */
  readonly images: 1 | 2;
  readonly confidence: number;
  readonly year: number;
  /** Who sells and who buys, as places in a list of names. */
  readonly people: readonly [number, number];
  readonly lot: number;
}
/** `side`: the scanner took only the front. `blank`: it took both sides and threw away what looked empty. */
export type Setting = 'side' | 'blank';
/** One explanation of what happened: which setting, on which scanners, and from when to when. */
export interface Story { readonly setting: Setting; readonly scanners: readonly number[]; readonly from: number; readonly to: number }
export interface Town {
  readonly run: number;
  /** The two deeds that Naomi found. */
  readonly found: readonly [Want, Want];
  readonly truth: Story;
}

export const crateOf = ({ scanner, time }: Pick<Want, 'scanner' | 'time'>): number => scanner * TIMES.length + time;
const isIn = (story: Story, { scanner, time }: Pick<Want, 'scanner' | 'time'>): boolean => time >= story.from && time <= story.to && story.scanners.includes(scanner);
export const imagesIn = (story: Story, want: Want): 1 | 2 => (isIn(story, want) && (story.setting === 'side' || want.back !== 'ink') ? 1 : 2);

/** The first two begin with the same two deeds and have different causes. After that each is drawn for itself. */
export function townOf(run: number): Town {
  const first = run < 2, random = createRandom(7919 * (first ? 1 : run) + 13), draw = (n: number) => Math.floor(random() * n);
  const scanner = first ? 1 : draw(3), a = first ? 3 : 1 + draw(4), b = first ? 4 : a + 1 + draw(2), found = [a, b].map((time) => ({ scanner, time, back: 'pencil', front: 'typed' })) as unknown as Town['found'];
  const setting: Setting = first ? (run ? 'blank' : 'side') : draw(2) ? 'blank' : 'side', longer = first ? [2, 0][run]! : setting === 'side' ? draw(4) : b > a + 1 ? 0 : draw(2);
  const room = Math.min(longer, a), before = Math.max(longer - (7 - b), first ? room : draw(room + 1));
  return { run, found, truth: { setting, scanners: setting === 'side' ? [scanner] : SCANNERS, from: a - before, to: b + longer - before } };
}

export function deedOf(town: Town, want: Want, at: number): Deed {
  const random = createRandom(104_729 * (Math.max(1, town.run) + 1) + 97 * crateOf(want) + at), draw = (n: number) => Math.floor(random() * n), seller = draw(8);
  return {
    ...want, no: 4100 + crateOf(want) * 64 + at * 8 + draw(8), images: imagesIn(town.truth, want), confidence: 97 + draw(3), year: 1931 + draw(52),
    people: [seller, (seller + 1 + draw(7)) % 8], lot: 5 + draw(36),
  };
}
/** Something was written on the back, and the file has no image of it. */
export const isLost = ({ back, images }: Pick<Deed, 'back' | 'images'>): boolean => back !== 'nothing' && images === 1;
/** What the register says: it repeats the images. */
export const hasClause = ({ back, images }: Pick<Deed, 'back' | 'images'>): boolean => back !== 'nothing' && images === 2;

export const differ = (a: Want, b: Want): readonly Trait[] => TRAITS.filter((trait) => a[trait] !== b[trait]);

/* What somebody can believe */

/** Every explanation of Naomi's two deeds. It is the same for the player whatever the truth is. */
export function storiesOf({ found: [a, b] }: Pick<Town, 'found'>): readonly Story[] {
  const all: Story[] = [];
  for (const setting of ['side', 'blank'] as const) for (const scanners of [[a.scanner], SCANNERS]) for (let from = 0; from <= a.time; from++) for (let to = b.time; to < TIMES.length; to++) all.push({ setting, scanners, from, to });
  return all;
}
export const storiesLeft = (town: Pick<Town, 'found'>, seen: readonly Deed[]): readonly Story[] => storiesOf(town).filter((story) => seen.every((deed) => imagesIn(story, deed) === deed.images));

/* The crates */

export const lostIn = ({ truth }: Town, crate: number): number => (isIn(truth, { scanner: Math.floor(crate / TIMES.length), time: crate % TIMES.length }) ? (truth.setting === 'side' ? PENCIL + INK : PENCIL) : 0);
export interface Result {
  /** Clauses that the register does not have: in crates that stayed, in crates that left, and the most that anybody could have kept. */
  readonly kept: number;
  readonly gone: number;
  readonly most: number;
  /** Crates that stayed and had lost nothing, and the days that all of them take. */
  readonly idle: number;
  readonly days: number;
}
export function resultOf(town: Town, kept: readonly number[]): Result {
  const all = Array.from({ length: CRATES }, (_, crate) => lostIn(town, crate)), sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0), saved = sum(kept.map((crate) => all[crate]!));
  return { kept: saved, gone: sum(all) - saved, most: sum([...all].sort((a, b) => b - a).slice(0, KEEP)), idle: kept.filter((crate) => !all[crate]).length, days: kept.length * DAYS };
}

/* What the player does */

/** Where the clause got lost: the program had it, it never came into the file, or the paper does not say it. */
export type Place = 'reader' | 'scan' | 'paper' | 'unsure';
export type Cause = Setting | 'reader' | 'unsure';
export type Letter = 'all' | 'known' | 'share';
export type Side = 'back' | 'scan';
export type Step =
  | { readonly kind: 'look'; readonly deed: number; readonly side: Side }
  | { readonly kind: 'place'; readonly place: Place }
  | { readonly kind: 'ask'; readonly want: Want }
  | { readonly kind: 'say'; readonly cause: Cause; readonly kept: readonly number[]; readonly letter: Letter };
export interface Work {
  readonly looked: Readonly<Record<Side, readonly number[]>>;
  readonly place: Place | null;
  readonly asked: readonly Want[];
  readonly said: { readonly cause: Cause; readonly kept: readonly number[]; readonly letter: Letter } | null;
}
export const START: Work = { looked: { back: [], scan: [] }, place: null, asked: [], said: null };
export type Stage = 'two' | 'ask' | 'end';
export const stageOf = ({ place, said }: Work): Stage => (said ? 'end' : place ? 'ask' : 'two');
export const tripsLeft = ({ asked }: Work): number => ASKS - asked.length;
export const openedOf = (town: Town, { asked }: Pick<Work, 'asked'>): readonly Deed[] => [...town.found, ...asked].map((want, at) => deedOf(town, want, at));

/** `done`: the case is closed. `known`: seen already. `early`: first say where the clause got lost, or ask for a deed. */
export type Refusal = 'done' | 'known' | 'early' | 'trips' | 'room' | 'unknown';
const isWant = ({ scanner, time, back, front }: Want): boolean => SCANNERS.some((x) => x === scanner) && TIMES.some((x) => x === time) && ['pencil', 'ink', 'nothing'].includes(back) && ['typed', 'hand'].includes(front);
export function refusalOf(work: Work, step: Step): Refusal | null {
  if (work.said) return 'done';
  switch (step.kind) {
    case 'look': return step.deed < 0 || step.deed >= 2 + work.asked.length || !Number.isInteger(step.deed) ? 'unknown' : work.looked[step.side].includes(step.deed) ? 'known' : null;
    case 'place': return work.place ? 'known' : null;
    case 'ask': return !work.place ? 'early' : !isWant(step.want) ? 'unknown' : tripsLeft(work) < 1 ? 'trips' : null;
    case 'say': return !work.place || !work.asked.length ? 'early' : new Set(step.kept).size !== step.kept.length || step.kept.some((crate) => !Number.isInteger(crate) || crate < 0 || crate >= CRATES) ? 'unknown' : step.kept.length > KEEP ? 'room' : null;
  }
}
/** A step that is not possible changes nothing. */
export function apply(work: Work, step: Step): Work {
  if (refusalOf(work, step)) return work;
  switch (step.kind) {
    case 'look': return { ...work, looked: { ...work.looked, [step.side]: [...work.looked[step.side], step.deed] } };
    case 'place': return { ...work, place: step.place };
    case 'ask': return { ...work, asked: [...work.asked, { scanner: step.want.scanner, time: step.want.time, back: step.want.back, front: step.want.front }] };
    case 'say': return { ...work, said: { cause: step.cause, kept: [...step.kept].sort((a, b) => a - b), letter: step.letter } };
  }
}
export const play = (steps: readonly Step[]): Work => steps.reduce(apply, START);

/* What a screen may show */

export interface Face extends Omit<Deed, 'back' | 'images'> {
  /** Null until somebody turned the paper over, or saw it on a second image. */
  readonly back: Back | null;
  /** Null until somebody opened the file. */
  readonly images: 1 | 2 | null;
  readonly clause: boolean;
}
export interface Visible { readonly stage: Stage; readonly trips: number; readonly deeds: readonly Face[] }
const knowsBack = ({ looked }: Work, at: number, images: 1 | 2): boolean => looked.back.includes(at) || (images === 2 && looked.scan.includes(at));
/** All that a screen may draw before the end. It marks nothing that does not agree. */
export const visible = (town: Town, work: Work): Visible => ({
  stage: stageOf(work), trips: tripsLeft(work),
  deeds: openedOf(town, work).map(({ back, images, ...deed }, at) => ({ ...deed, back: knowsBack(work, at, images) ? back : null, images: work.looked.scan.includes(at) ? images : null, clause: hasClause({ back, images }) })),
});

/** `shown`: nothing else explains the deeds. `fits`: something else explains them too. `against`: a deed says otherwise. */
export type Standing = 'shown' | 'fits' | 'against';
export interface Ending {
  /** The deeds of which the back and the file are known. Only these say anything. */
  readonly compared: readonly Deed[];
  /** How the named cause stands against them, whatever is true. Null when none was named. */
  readonly standing: Standing | null;
  readonly isRight: boolean;
  /** Ink that was lost; ink that was kept where pencil must have been lost; and something lost on another scanner. The first two tell the cause, and nothing else does. */
  readonly inkLost: Deed | null;
  readonly inkKept: Deed | null;
  readonly elsewhere: Deed | null;
  /** Requests that changed one single thing from a deed that lay open already. */
  readonly single: number;
  readonly result: Result;
}
const standingOf = (cause: Cause, stories: readonly Story[], compared: readonly Deed[]): Standing | null =>
  cause === 'unsure' ? null : cause === 'reader' ? (compared.some(isLost) ? 'against' : 'fits') : !stories.some(({ setting }) => setting === cause) ? 'against' : stories.every(({ setting }) => setting === cause) ? 'shown' : 'fits';
export function singleOf(town: Town, { asked }: Pick<Work, 'asked'>): number {
  return asked.filter((want, at) => { const gaps = [...town.found, ...asked.slice(0, at)].map((other) => differ(want, other).length); return Math.min(...gaps) === 1; }).length;
}
export function endOf(town: Town, work: Work): Ending | null {
  if (!work.said) return null;
  const compared = openedOf(town, work).filter(({ images }, at) => knowsBack(work, at, images) && work.looked.scan.includes(at)), lost = compared.filter(isLost);
  const sides = storiesLeft(town, compared.filter(({ back }) => back !== 'ink')).filter(({ setting }) => setting === 'side');
  return {
    compared, standing: standingOf(work.said.cause, storiesLeft(town, compared), compared), isRight: work.said.cause === town.truth.setting,
    inkLost: lost.find(({ back }) => back === 'ink') ?? null,
    inkKept: compared.find((deed) => deed.back === 'ink' && hasClause(deed) && sides.every((story) => imagesIn(story, deed) === 1)) ?? null,
    elsewhere: lost.find(({ scanner }) => scanner !== town.found[0].scanner) ?? null, single: singleOf(town, work), result: resultOf(town, work.said.kept),
  };
}
