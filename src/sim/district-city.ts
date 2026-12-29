import { createRandom, type Random } from './random';

/**
 * What the first district is made of: the shops, their suppliers and house rules, and every request that comes in.
 * Everything here follows from the seed and the date, never from what the player does.
 */

/** A step is six minutes of work, as long as one check. The desks are open from 9:00 to 15:00, Monday to Friday. */
export const DAY = 60;
export const DAYS = 5;
export const WEEK = DAY * DAYS;
export const weekOf = (t: number) => Math.floor(t / WEEK);
export const dayOf = (t: number) => Math.floor(t / DAY);

export const FAMILIES = ['reader', 'desk'] as const;
/** A reader takes numbers from delivery slips. A desk answers what guests and patients write. */
export type Family = (typeof FAMILIES)[number];

export const SHOPS = ['nora', 'rosa', 'frank', 'dentist', 'hotel', 'clinic', 'nora2'] as const;
export type ShopId = (typeof SHOPS)[number];

export interface ShopInfo {
  readonly family: Family;
  /** Steps at your desk for a system that nobody has yet. */
  readonly build: number;
  /** Half of it is paid at the start, the other half after some good weeks. */
  readonly once: number;
  readonly fee: number;
  /** Requests in a week. */
  readonly volume: number;
  /** When requests come in, in steps from 9:00, and how long an answer may take. */
  readonly at: readonly number[];
  readonly wait: number;
  /** Share of slips on which somebody wrote by hand that boxes went back. */
  readonly notes: number;
  /** Share of messages that a person must approve, whatever the system has shown so far. */
  readonly private: number;
}

export const shopInfo: Readonly<Record<ShopId, ShopInfo>> = {
  nora: { family: 'reader', build: 25, once: 60, fee: 45, volume: 50, at: [0], wait: 30, notes: 0, private: 0 },
  rosa: { family: 'reader', build: 25, once: 60, fee: 45, volume: 40, at: [10], wait: 40, notes: 0, private: 0 },
  frank: { family: 'reader', build: 40, once: 100, fee: 70, volume: 75, at: [5, 20, 35], wait: 25, notes: 0.12, private: 0 },
  dentist: { family: 'desk', build: 110, once: 160, fee: 75, volume: 45, at: [0, 15, 30, 45], wait: 15, notes: 0, private: 0 },
  hotel: { family: 'desk', build: 165, once: 240, fee: 100, volume: 90, at: [0, 10, 20, 30, 40, 50], wait: 10, notes: 0, private: 0 },
  clinic: { family: 'desk', build: 140, once: 200, fee: 90, volume: 50, at: [0, 15, 30, 40], wait: 20, notes: 0, private: 0.25 },
  nora2: { family: 'reader', build: 25, once: 60, fee: 45, volume: 40, at: [5], wait: 30, notes: 0.3, private: 0 },
};

/** Suppliers print the slips. House rules and booking programs stand behind the answers of a desk. */
export const SOURCES = ['miller', 'harbor', 'booker', 'dentist', 'hotel', 'clinic'] as const;
export type SourceId = (typeof SOURCES)[number];

/** The city that everybody meets first. Its first week is written by hand. */
export const FIRST_CITY = 0;

export interface Facts {
  /** Chance that a source changes in a week. */
  readonly rate: number;
  /** Share of changes after which a system is wrong without a sign of doubt. */
  readonly quiet: number;
  /** Share of requests at which a system says that it is not sure. */
  readonly doubt: number;
  /** Share of requests that a system reads wrongly and is still sure about. No version ever loses this. */
  readonly slips: number;
  readonly size: number;
  readonly source: Readonly<Record<ShopId, SourceId>>;
  /** When a shop asks for help. The second shop of Nora only asks when the first does well. */
  readonly asks: Readonly<Record<ShopId, number>>;
}

/** Chance of its own for everything, so that a decision at one shop never moves the luck of another. */
export function luck(seed: number, ...place: readonly number[]): Random {
  let mixed = (seed ^ 0x9e3779b9) >>> 0;
  for (const part of place) {
    mixed = Math.imul(mixed ^ (part + 0x7f4a7c15), 0x85ebca6b) >>> 0;
    mixed = (mixed ^ (mixed >>> 13)) >>> 0;
  }
  return createRandom(mixed);
}
const pick = <T>(random: Random, ...items: readonly T[]) => items[Math.floor(random() * items.length)]!;

const known = new Map<number, Facts>();
export function factsOf(seed: number): Facts {
  const old = known.get(seed);
  if (old) return old;
  const facts = seed === FIRST_CITY ? firstFacts : drawFacts(seed);
  known.set(seed, facts);
  return facts;
}

const NEVER = Number.MAX_SAFE_INTEGER;
const firstFacts: Facts = {
  rate: 0.05, quiet: 0.6, doubt: 0.15, slips: 0.02, size: 1,
  source: { nora: 'miller', rosa: 'miller', frank: 'miller', dentist: 'booker', hotel: 'hotel', clinic: 'booker', nora2: 'miller' },
  asks: { nora: 0, rosa: 66, hotel: 95, frank: 290, dentist: 2 * WEEK, clinic: 4 * WEEK, nora2: NEVER },
};

function drawFacts(seed: number): Facts {
  const random = luck(seed, 1);
  const alone = random() < 0.4;
  const shared = random() < 0.5;
  const first = pick<ShopId>(random, 'nora', 'rosa', 'dentist');
  const early = (['nora', 'rosa', 'frank', 'dentist', 'hotel', 'clinic'] as const).map((shop) => [shop, shop === first ? 0 : Math.floor(random() * 6 * DAYS) * DAY] as const);
  return {
    rate: pick(random, 0.02, 0.05, 0.09), quiet: pick(random, 0.25, 0.75), doubt: pick(random, 0.08, 0.18, 0.32),
    slips: pick(random, 0.005, 0.015, 0.035), size: pick(random, 1.2, 1.7, 2.3),
    source: {
      nora: 'miller', nora2: 'miller', rosa: alone ? 'harbor' : 'miller', frank: random() < 0.5 ? 'harbor' : 'miller',
      hotel: 'hotel', dentist: shared ? 'booker' : 'dentist', clinic: shared ? 'booker' : 'clinic',
    },
    asks: { ...(Object.fromEntries(early) as Record<Exclude<ShopId, 'nora2'>, number>), nora2: NEVER },
  };
}

/* What changes outside */

export interface Change { readonly quiet: boolean; readonly t: number }

/** The change that a source makes on this day, if any. Changes begin in the third week. */
export function changeOn(seed: number, source: SourceId, day: number): Omit<Change, 't'> | undefined {
  if (seed === FIRST_CITY && day < DAYS * 2) return day === 3 && source === 'miller' ? { quiet: true } : undefined;
  if (day < DAYS * 2) return undefined;
  const { rate, quiet } = factsOf(seed);
  const random = luck(seed, 2, SOURCES.indexOf(source), day);
  return random() < rate / DAYS ? { quiet: random() < quiet } : undefined;
}

export const COLUMNS = ['ordered', 'boxes', 'size', 'price'] as const;
export type Column = (typeof COLUMNS)[number];
/** The columns of a slip, print after print. A reader that knows one print is wrong on the next one. */
const PRINTS: readonly (readonly Column[])[] = [
  ['boxes', 'size'],
  ['ordered', 'boxes', 'size'],
  ['ordered', 'boxes', 'size', 'price'],
  ['boxes', 'ordered', 'size', 'price'],
  ['price', 'boxes', 'size'],
];
export const printOf = (revision: number) => PRINTS[revision % PRINTS.length]!;

export const TOPICS = ['open', 'price', 'move', 'cancel', 'parking', 'rules'] as const;
/** The house rule on a topic, as a number that grows when the rule changes. Every change touches half of the topics. */
export const houseRule = (topic: number, revision: number) =>
  topic * 100 + Array.from({ length: revision }, (_, n) => (topic + n) % 2).reduce((sum, touched) => sum + touched, 0);

/* Requests */

interface Common { readonly shop: ShopId; readonly t: number; readonly due: number; /** Steps from the deadline until the client notices a wrong one. A guest notices sooner than a shelf does. */ readonly notice: number; /** Decides whether it is in the sample. */ readonly draw: number }
export interface Slip extends Common {
  readonly what: number;
  readonly boxes: number;
  readonly ordered: number;
  readonly size: number;
  readonly price: number;
  /** A number that belongs to the name of the item. */
  readonly name?: number;
  /** The number of boxes that the reader sees. It says that it is not sure when it notices the smudge. */
  readonly smudge?: number;
  readonly blind?: true;
  /** Boxes that went back, written by hand. */
  readonly back?: number;
}
export interface Message extends Common {
  readonly topic: number;
  /** The topic that the system takes it for. */
  readonly taken?: number;
  readonly blind?: true;
  readonly private?: true;
}
export type Request = Slip | Message;
export const isSlip = (request: Request): request is Slip => 'boxes' in request;

/** The deliveries of the first week. */
const FIRST_WEEK: Readonly<Partial<Record<ShopId, readonly (readonly [day: number, at: number, count: number, wait: number])[]>>> = {
  nora: [[0, 40, 6, 19], [1, 0, 16, 30], [2, 0, 8, 30], [3, 0, 12, 30], [4, 0, 8, 30]],
  rosa: [[2, 10, 8, 40], [3, 20, 8, 30], [4, 10, 6, 35]],
};

/** What comes in at a shop on a day. `grown` is how much the shop has grown since it became a client. */
export function requestsOn(seed: number, shop: ShopId, day: number, grown = 1): readonly Request[] {
  // The engine asks for the same day at every delivery, so the last few days are kept.
  const key = `${seed} ${shop} ${day} ${grown}`;
  const old = drawn.get(key);
  if (old) return old;
  const requests = drawRequests(seed, shop, day, grown);
  if (drawn.size >= 50) drawn.clear();
  drawn.set(key, requests);
  return requests;
}
const drawn = new Map<string, readonly Request[]>();

function drawRequests(seed: number, shop: ShopId, day: number, grown: number): readonly Request[] {
  const info = shopInfo[shop];
  const facts = factsOf(seed);
  const written = seed === FIRST_CITY && day < DAYS ? FIRST_WEEK[shop] : undefined;
  const random = luck(seed, 3, SHOPS.indexOf(shop), day);
  const count = Math.round((info.volume * facts.size * grown * (0.8 + random() * 0.4)) / DAYS);
  const deliveries = written
    ? written.filter(([on]) => on === day).map(([, at, number, wait]) => ({ at, number, wait }))
    : info.at.map((at, i) => ({ at, wait: info.wait, number: Math.floor((count * (i + 1)) / info.at.length) - Math.floor((count * i) / info.at.length) }));
  return deliveries.flatMap(({ at, number, wait }) => Array.from({ length: number }, (): Request => {
    const t = day * DAY + at;
    // The same number of draws for every request, so one more request never changes the others.
    const [a, b, c, d, e, f, g, h, i] = Array.from({ length: 9 }, random) as [number, number, number, number, number, number, number, number, number];
    const common = { shop, t, due: t + wait, notice: written ? 0 : Math.floor(g * (info.family === 'desk' ? 2 : 5)) * DAY, draw: h };
    const doubt = a < facts.doubt;
    const blind = !doubt && a < facts.doubt + facts.slips;
    const guess = doubt && b < 0.75;
    if (info.family === 'desk') {
      const topic = Math.floor(c * TOPICS.length);
      return {
        ...common, topic, ...(doubt || blind ? { taken: guess ? topic : (topic + 1) % TOPICS.length } : {}), ...(blind ? { blind } : {}),
        ...(d < info.private ? { private: true } : {}),
      };
    }
    const boxes = 2 + Math.floor(c * 5);
    return {
      ...common, what: Math.floor(i * 12), boxes, ordered: boxes + (d < 0.5 ? 1 + Math.floor(d * 6) : 0), size: 2 + Math.floor(e * 9), price: 11 + Math.floor(f * 40),
      ...(i < 0.3 ? { name: 7 } : {}), ...(doubt || blind ? { smudge: guess ? boxes : boxes + 5 } : {}), ...(blind ? { blind } : {}),
      ...(!doubt && !blind && b < info.notes ? { back: 1 } : {}),
    };
  }));
}

/* What a system makes of a request */

/** One version of a program. It knows the print or the house rules as they were when it was made. */
export interface Version {
  readonly no: number;
  readonly knows: Readonly<Partial<Record<SourceId, number>>>;
  /** Does it stop at a note that somebody wrote by hand? */
  readonly notes: boolean;
  /** A repair broke something that worked before. */
  readonly flaw: boolean;
  /** Runs on the large model. This belongs to the shop, not to the program. */
  readonly large?: true;
}

/** What a large model makes easy: most of the smudges and vague messages that stop a small one. It knows no more about a new print. */
export const LARGE = 0.7;
function clearer(request: Request): Request {
  // A number of its own, so that the requests in the sample are not the easy ones.
  if ((request.draw * 7919) % 1 >= LARGE) return request;
  if (isSlip(request)) {
    const { smudge: _, blind: __, ...clear } = request;
    return clear;
  }
  const { taken: _, blind: __, ...clear } = request;
  return clear;
}

export interface Answer { readonly got: number; readonly sure: boolean; readonly right: number }

/** Nothing here is told whether an answer is right: the system reads with what it knows, and the truth comes from the facts. */
export function answerTo(asked: Request, source: SourceId, revision: number, loud: boolean, version: Version): Answer {
  const request = version.large ? clearer(asked) : asked;
  const old = version.knows[source] ?? 0;
  const sure = !(loud && old < revision);
  if (!isSlip(request)) {
    const { topic, taken = topic, blind } = request;
    const heard = version.flaw && taken === 0 ? 1 : taken;
    return { got: houseRule(heard, old), right: houseRule(topic, revision), sure: sure && (request.taken === undefined || !!blind) };
  }
  const { boxes, size, name, smudge = boxes, blind, back = 0 } = request;
  const print = printOf(revision);
  const row = print.map((column) => (column === 'boxes' ? smudge : request[column]));
  const knew = printOf(old);
  const seen = version.flaw && name !== undefined ? name : row[knew.indexOf('boxes')] ?? 0;
  const each = row.at(knew.indexOf('size') - knew.length) ?? 0;
  return { got: seen * each, right: (boxes - back) * size, sure: sure && (request.smudge === undefined || !!blind) && !(back > 0 && version.notes) };
}
