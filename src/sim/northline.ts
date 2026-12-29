import { createRandom } from './random';

/**
 * Ten working days at Northline Freight, the first client of the FDE simulator. The player studies real requests, asks
 * people, compares four candidates, and recommends one plan. Nothing here says which shipment is misleading: `statusOf`
 * reads its scans as the API does, `arrived` reads them as the customer lives them, and a rule is only a way to read them.
 * A screen may show only what `visible` gives.
 */

/* What hides behind this Northline */

export const CAUSES = ['place', 'parcels', 'newest', 'signer'] as const;
/** Why a shipment says DELIVERED while the customer waits: a depot scan, a missing parcel, a parcel taken back, a neighbour. */
export type Cause = (typeof CAUSES)[number];
export const MIXES = ['tracking', 'changes'] as const;
export type Mix = (typeof MIXES)[number];
export const ACCESSES = ['open', 'board', 'frozen'] as const;
export type Access = (typeof ACCESSES)[number];
export interface Northline {
  readonly cause: Cause;
  /** Whether the misleading status is common, or real but rare. */
  readonly common: boolean;
  readonly mix: Mix;
  /** How long a new program waits for approval. `frozen`: until after the autumn peak, so not within this project. */
  readonly access: Access;
}
export const everyNorthline: readonly Northline[] = ACCESSES.flatMap((access) => MIXES.flatMap((mix) => [true, false].flatMap((common) => CAUSES.map((cause) => ({ cause, common, mix, access })))));
/** The first run is the one from the wireframe. Later ones take all of them in turn, and neighbours differ in most things. */
export function northlineOf(run: number): Northline {
  const size = everyNorthline.length;
  return everyNorthline[(((run * 29) % size) + size) % size]!;
}

/* Requests and their shipments */

export const KINDS = ['tracking', 'change', 'exception'] as const;
export type Kind = (typeof KINDS)[number];
export type Status = 'DELIVERED' | 'IN TRANSIT' | 'OUT FOR DELIVERY' | 'AT DEPOT' | 'RETURNED' | 'FAILED ATTEMPT';
export interface Scan {
  /** Day of the week, 1 is Monday, and the time. Text order is time order. */
  readonly at: string;
  readonly event: Status | 'LOADED' | 'TAKEN BACK';
  readonly place: string;
  readonly parcel: number;
  /** Who signed, or null. */
  readonly by: string | null;
}
export interface Shipment {
  readonly to: string;
  readonly contact: string;
  readonly parcels: number;
  readonly scans: readonly Scan[];
}
export interface Request {
  readonly id: string;
  readonly kind: Kind;
  readonly contact: string;
  readonly to: string;
  /** How much there is to understand in the message, and whether it uses the shorthand of the trade. */
  readonly depth: number;
  readonly shorthand: boolean;
  /** Names a person or an address. */
  readonly personal: boolean;
  readonly status: Status;
  readonly at: string;
}
const request = (id: string, kind: Kind, contact: string, to: string, depth: number, marks: string, status: Status, at: string): Request =>
  ({ id, kind, contact, to, depth, shorthand: marks.includes('s'), personal: marks.includes('p'), status, at });
export const requests: readonly Request[] = [
  request('48217', 'tracking', 'Alma Reyes', '18 Mill Road', 0, 'p', 'DELIVERED', '2 16:42'),
  request('48220', 'tracking', 'Tom Becker', '7 Canal Street', 0, '', 'OUT FOR DELIVERY', '3 07:55'),
  request('48225', 'change', 'Priya Nair', '40 Harbor Way', 1, 's', 'IN TRANSIT', '3 06:10'),
  request('48231', 'tracking', 'Glen Foster', '212 Oak Avenue', 0, '', 'DELIVERED', '2 11:20'),
  request('48238', 'exception', 'Sara Lind', '5 Kiln Lane', 2, 'p', 'DELIVERED', '1 14:05'),
  request('48240', 'tracking', 'Omar Haddad', '91 Market Street', 0, '', 'IN TRANSIT', '3 05:30'),
  request('48244', 'change', 'Kim Doyle', '33 Elm Street', 1, 'p', 'IN TRANSIT', '3 08:15'),
  request('48251', 'tracking', 'Ruben Ortiz', '14 Station Road', 1, '', 'OUT FOR DELIVERY', '3 08:02'),
  request('48259', 'exception', 'Helen Marsh', '2 Clinic Drive', 2, 'p', 'RETURNED', '2 15:18'),
  request('48266', 'tracking', 'Dana Whitlock', '76 College Avenue', 0, 'p', 'DELIVERED', '2 17:05'),
  request('48270', 'tracking', 'Ian Cole', '9 Quarry Road', 0, '', 'DELIVERED', '2 09:48'),
  request('48277', 'change', 'Marta Silva', '1 Pier Road', 1, 's', 'IN TRANSIT', '3 04:50'),
  request('48283', 'tracking', 'Joel Grant', '58 Union Boulevard', 0, '', 'OUT FOR DELIVERY', '3 08:20'),
  request('48290', 'exception', 'Nadia Petrov', '120 Science Park', 1, 's', 'FAILED ATTEMPT', '2 12:40'),
  request('48302', 'tracking', 'Carl Jensen', '110 Union Boulevard', 0, '', 'DELIVERED', '2 18:11'),
  request('48309', 'tracking', 'Beth Osei', '27 Garden Lane', 0, '', 'DELIVERED', '1 16:30'),
  request('48315', 'change', 'Luis Romero', '64 Vine Street', 0, 's', 'AT DEPOT', '3 03:15'),
  request('48322', 'tracking', 'Fay Morgan', '8 Lens Court', 0, 's', 'IN TRANSIT', '3 07:01'),
  request('48330', 'exception', 'Paul Adler', '45 Bridge Street', 3, 'p', 'DELIVERED', '1 10:12'),
  request('48337', 'tracking', 'Rita Chung', '300 Paper Mill Road', 0, '', 'IN TRANSIT', '3 06:44'),
  request('48344', 'change', 'Sam Whitaker', '11 Lake Road', 1, 's', 'IN TRANSIT', '3 02:20'),
  request('48352', 'tracking', 'Yusuf Demir', '19 Weaver Street', 0, '', 'IN TRANSIT', '3 07:33'),
  request('48360', 'exception', 'Grace Lowe', '6 Pharmacy Row', 2, 'p', 'IN TRANSIT', '2 20:00'),
  request('48391', 'tracking', 'Victor Hale', '83 Motor Mile', 0, '', 'DELIVERED', '2 15:27'),
];
export const FIRST = '48217';
export const requestOf = (id: string) => requests.find((one) => one.id === id);
const HUB = 'Columbus hub';
const DEPOT = 'Northwest depot, dock 3';
/** Nobody signed for these, and they did arrive. */
const unsigned = ['48270', '48309'];
const strange = { common: [FIRST, '48266', '48302', '48391'], rare: [FIRST] };

export function shipmentOf({ cause, common }: Northline, { id, contact, to, status, at }: Request): Shipment {
  const loaded = (parcel: number): Scan => ({ at: '1 08:05', event: 'LOADED', place: HUB, parcel, by: null });
  const last = (place: string, by: string | null): Scan => ({ at, event: status, place, parcel: 1, by });
  if (status !== 'DELIVERED') return { to, contact, parcels: 1, scans: [loaded(1), last(status === 'AT DEPOT' ? DEPOT : status === 'FAILED ATTEMPT' ? to : HUB, null)] };
  const good = last(to, unsigned.includes(id) ? null : contact);
  if (!strange[common ? 'common' : 'rare'].includes(id)) return { to, contact, parcels: 1, scans: [loaded(1), good] };
  switch (cause) {
    case 'place': return { to, contact, parcels: 1, scans: [loaded(1), last(DEPOT, 'J. Pratt')] };
    case 'parcels': return { to, contact, parcels: 2, scans: [loaded(1), loaded(2), { at: '2 06:30', event: 'AT DEPOT', place: DEPOT, parcel: 2, by: null }, good] };
    case 'newest': return { to, contact, parcels: 1, scans: [loaded(1), good, { at: '2 19:30', event: 'TAKEN BACK', place: DEPOT, parcel: 1, by: null }] };
    case 'signer': return { to, contact, parcels: 1, scans: [loaded(1), last(to, 'T. Vance')] };
  }
}
/** The API keeps DELIVERED from the moment that anybody scans it. */
export function statusOf({ scans }: Shipment): Scan['event'] {
  return scans.some(({ event }) => event === 'DELIVERED') ? 'DELIVERED' : scans.at(-1)!.event;
}
/** What the customer lives: every parcel came to the address, stayed there, and no stranger has it. */
export function arrived({ to, contact, parcels, scans }: Shipment): boolean {
  return Array.from({ length: parcels }, (_, i) => scans.filter(({ parcel }) => parcel === i + 1).at(-1)!)
    .every(({ event, place, by }) => event === 'DELIVERED' && place === to && (by === null || by === contact));
}
export const RULES = ['api', ...CAUSES] as const;
/** When the system may say “delivered”. */
export type Rule = (typeof RULES)[number];
export function saysDelivered(shipment: Shipment, rule: Rule): boolean {
  const done = shipment.scans.filter(({ event }) => event === 'DELIVERED');
  if (!done.length) return false;
  switch (rule) {
    case 'api': return true;
    case 'place': return done.every(({ place }) => place === shipment.to);
    case 'parcels': return new Set(done.map(({ parcel }) => parcel)).size === shipment.parcels;
    case 'newest': return shipment.scans.at(-1)!.event === 'DELIVERED';
    case 'signer': return done.every(({ by }) => by === shipment.contact);
  }
}
export const misleads = (northline: Northline, one: Request) => {
  const shipment = shipmentOf(northline, one);
  return statusOf(shipment) === 'DELIVERED' && !arrived(shipment);
};
/** Whether a rule stops the false replies of this Northline. */
export const repairs = (northline: Northline, rule: Rule) => !saysDelivered(shipmentOf(northline, requestOf(FIRST)!), rule);

/* The candidates */

export const MODELS = ['swift', 'atlas', 'forge'] as const;
export type Model = (typeof MODELS)[number];
export const CANDIDATES = [...MODELS, 'rules'] as const;
export type Candidate = (typeof CANDIDATES)[number];
export interface Facts {
  /** Dollars for a million tokens, in and out, and for a week of its own machine. */
  readonly input: number;
  readonly output: number;
  readonly week: number;
  /** Seconds: usual, and p95. */
  readonly usual: number;
  readonly p95: number;
  /** Points in the public ranking. */
  readonly ranking: number | null;
  readonly skill: number;
  /** Trained on freight papers, so shorthand helps it. */
  readonly trade: boolean;
  /** Sends messages to a place that security has not approved. */
  readonly leaves: boolean;
}
export const facts: Readonly<Record<Candidate, Facts>> = {
  swift: { input: 0.2, output: 0.8, week: 0, usual: 0.6, p95: 1.8, ranking: 61, skill: 1, trade: false, leaves: true },
  atlas: { input: 1.5, output: 6, week: 0, usual: 1.4, p95: 4.8, ranking: 78, skill: 2, trade: false, leaves: false },
  forge: { input: 0, output: 0, week: 30, usual: 1.1, p95: 8, ranking: 64, skill: 1, trade: true, leaves: false },
  rules: { input: 0, output: 0, week: 0, usual: 0.1, p95: 0.4, ranking: null, skill: 0, trade: false, leaves: false },
};
const TOKENS = { input: 2000, output: 300 };
export const priceOf = (one: Candidate) => (TOKENS.input * facts[one].input + TOKENS.output * facts[one].output) / 1e6;

const COIN = 0.6;
const isPlain = ({ kind, depth, shorthand }: Request) => kind === 'tracking' && !depth && !shorthand;
/** How likely it is that a candidate understands a request. Null: the rules pass it to a person. */
export function chanceOf(one: Candidate, request: Request): number | null {
  if (one === 'rules') return isPlain(request) ? 1 : null;
  const { skill, trade } = facts[one];
  const spare = skill - request.depth - (request.shorthand ? (trade ? -1 : 1) : 0);
  return spare > 0 ? 1 : spare < 0 ? 0 : COIN;
}
export type Answer = 'person' | 'misread' | 'false' | 'true';
/** `round` counts the earlier runs of the same candidate: a model does not answer the same way every time. */
export function answerOf(northline: Northline, one: Candidate, request: Request, rule: Rule, round: number): Answer {
  const chance = chanceOf(one, request);
  if (chance === null) return 'person';
  if (chance < 1 && createRandom(Number(request.id) * 31 + CANDIDATES.indexOf(one) * 7 + round * 1009)() >= chance) return 'misread';
  const shipment = shipmentOf(northline, request);
  return saysDelivered(shipment, rule) && !arrived(shipment) ? 'false' : 'true';
}

/* The work */

export const EVIDENCE = ['threads', 'events', 'denise'] as const;
/** The rest of each email thread, the raw scans, or two hours beside the dispatcher. */
export type Evidence = (typeof EVIDENCE)[number];
export const PEOPLE = ['denise', 'alan', 'irene'] as const;
export type Person = (typeof PEOPLE)[number];
export const QUESTIONS = ['show', 'from', 'fails', 'approve'] as const;
export type Question = (typeof QUESTIONS)[number];
export const FINDINGS = ['load', 'repeat', 'contra', 'similar', 'meaning', 'access', 'privacy', 'dispute', 'count', 'bench', 'held'] as const;
/** What the player can show to somebody else. */
export type Finding = (typeof FINDINGS)[number];

export const METRICS = ['share', 'minutes', 'repeat'] as const;
export const SCOPES = ['all', 'tracking', 'both'] as const;
export const UNCLEAR = ['person', 'model'] as const;
export interface Promised {
  readonly metric: (typeof METRICS)[number];
  readonly scope: (typeof SCOPES)[number];
  readonly unclear: (typeof UNCLEAR)[number];
}
/** What the player expects, and how sure they are, in percent. */
export interface Guess {
  readonly value: number;
  readonly sure: number;
}
export const leadHours = { payroll: { hold: 2, samples: 3, no: 0 }, property: { call: 3, paid: 4, no: 0 } } as const;
export interface Leads {
  readonly payroll: keyof typeof leadHours.payroll;
  readonly property: keyof typeof leadHours.property;
}
export const FORMS = ['rules', 'drafts', 'hybrid', 'auto', 'stop'] as const;
export type Form = (typeof FORMS)[number];
export interface Plan {
  readonly form: Form;
  readonly model: Model | null;
  readonly rule: Rule;
}
export const usesModel = (form: Form) => form === 'drafts' || form === 'hybrid' || form === 'auto';

export type Step =
  | { readonly do: 'send'; readonly leads: Leads; readonly evidence: readonly Evidence[]; readonly promise: Promised; readonly guess: Guess }
  | { readonly do: 'open'; readonly id: string }
  | { readonly do: 'mark'; readonly id: string; readonly as: 'right' | 'wrong' }
  | { readonly do: 'ask'; readonly id: string; readonly who: Person; readonly what: Question }
  | { readonly do: 'later'; readonly evidence: Evidence }
  | { readonly do: 'run'; readonly model: Candidate; readonly rule: Rule; readonly set: readonly string[]; readonly guess?: Guess }
  | { readonly do: 'held'; readonly model: Candidate; readonly rule: Rule }
  | { readonly do: 'count' }
  | { readonly do: 'promise'; readonly promise: Promised }
  | { readonly do: 'demo' }
  | { readonly do: 'back' }
  | { readonly do: 'tell'; readonly plan: Plan; readonly show: readonly Finding[]; readonly guess: Guess };

export type Refusal = 'phase' | 'choice' | 'hours' | 'busy' | 'closed' | 'known' | 'needs' | 'nothing';
export const costs = { open: 1, ask: 1, later: 3, run: 3, held: 3, count: 3, promise: 3 } as const;
/** The first day, the hours up to the demonstration with it, and the hours between the demonstration and the decision. */
export const DAY = 6;
export const BEFORE = 54;
export const AFTER = 6;
export const PATIENCE = 4;
/** Hours of work until papers that were asked for later arrive. */
export const ARRIVES = 12;

export interface Run {
  readonly model: Candidate;
  readonly rule: Rule;
  readonly set: readonly string[];
  readonly round: number;
}
export interface Asked {
  readonly id: string;
  readonly who: Person;
  readonly what: Question;
  /** Whether the player already knew that a reply was false, since that changes the answer. */
  readonly knew: boolean;
}
export interface Work {
  readonly phase: 'day' | 'work' | 'demo' | 'after' | 'end';
  readonly used: number;
  readonly opened: readonly string[];
  readonly leads: Leads | null;
  readonly evidence: readonly Evidence[];
  readonly coming: { readonly evidence: Evidence; readonly at: number } | null;
  readonly promise: Promised | null;
  readonly guesses: readonly { readonly at: 'promise' | 'run' | 'plan'; readonly guess: Guess }[];
  readonly marks: Readonly<Record<string, 'right' | 'wrong'>>;
  readonly asked: readonly Asked[];
  readonly runs: readonly Run[];
  readonly held: { readonly model: Candidate; readonly rule: Rule } | null;
  readonly found: readonly Finding[];
  /** Knew about the false replies before the demonstration. */
  readonly early: boolean;
  /** Hours that were still free when the demonstration began. */
  readonly free: number;
  readonly plan: Plan | null;
  readonly show: readonly Finding[];
}
export const startWork: Work = {
  phase: 'day', used: 0, opened: [FIRST], leads: null, evidence: [], coming: null, promise: null, guesses: [], marks: {}, asked: [], runs: [], held: null, found: [], early: false, free: 0, plan: null, show: [],
};
const costOf = (work: Work, step: Step) => (step.do === 'open' ? (work.opened.includes(step.id) ? 0 : costs.open) : step.do in costs ? costs[step.do as keyof typeof costs] : 0);
export const hoursLeft = ({ phase, used }: Work) => (phase === 'work' ? BEFORE - used : phase === 'after' ? BEFORE + AFTER - used : 0);

/** Something on the desk shows what really happened to this shipment. */
export const canJudge = ({ evidence, asked }: Work, id: string) =>
  evidence.includes('threads') || evidence.includes('events') || asked.some((one) => one.id === id && one.who === 'denise' && one.what === 'show');
const samePromise = (a: Promised, b: Promised) => a.metric === b.metric && a.scope === b.scope && a.unclear === b.unclear;
const twoOf = (list: readonly string[]) => list.length === 2 && list[0] !== list[1];

/** Why a step is not possible now, or null. A refusal costs nothing. */
export function refusalOf(northline: Northline, work: Work, step: Step): Refusal | null {
  const { phase, found } = work;
  const phases: Readonly<Partial<Record<Step['do'], readonly Work['phase'][]>>> = { send: ['day'], promise: ['work'], demo: ['work'], back: ['demo'], tell: ['after'] };
  if (!(phases[step.do] ?? ['work', 'after']).includes(phase)) return 'phase';
  switch (step.do) {
    case 'send': if (!twoOf(step.evidence)) return 'choice'; break;
    case 'open': if (!requestOf(step.id)) return 'choice'; break;
    case 'mark': {
      const one = requestOf(step.id);
      if (!one || !work.opened.includes(step.id)) return 'closed';
      if (step.as === 'right') break;
      if (!canJudge(work, step.id)) return 'needs';
      // An exception was answered badly by definition: the thread shows that the customer had to write again.
      if (!misleads(northline, one) && !(one.kind === 'exception' && work.evidence.includes('threads'))) return 'nothing';
      break;
    }
    case 'ask':
      if (!work.opened.includes(step.id)) return 'closed';
      if (step.who === 'denise' && !work.evidence.includes('denise')) return 'needs';
      if (work.asked.some((one) => one.id === step.id && one.who === step.who && one.what === step.what && one.knew === found.includes('contra'))) return 'known';
      if (work.asked.filter(({ who }) => who === step.who).length >= PATIENCE) return 'busy';
      break;
    case 'later': if (work.coming || work.evidence.includes(step.evidence)) return 'known'; break;
    case 'run':
      if (!step.set.length || new Set(step.set).size !== step.set.length || !step.set.every(requestOf)) return 'choice';
      if (step.rule !== 'api' && !found.includes('contra')) return 'needs';
      break;
    case 'held':
      if (work.held) return 'known';
      if (!work.evidence.includes('denise') || (step.rule !== 'api' && !found.includes('contra'))) return 'needs';
      break;
    case 'count':
      if (found.includes('count')) return 'known';
      if (!found.includes('contra') || !work.evidence.includes('events')) return 'needs';
      break;
    case 'promise': if (work.promise && samePromise(work.promise, step.promise)) return 'known'; break;
    case 'tell':
      if (!twoOf(step.show) || usesModel(step.plan.form) !== (step.plan.model !== null)) return 'choice';
      if (!step.show.every((one) => found.includes(one))) return 'needs';
      break;
    default:
  }
  return costOf(work, step) > hoursLeft(work) ? 'hours' : null;
}

/** Does one step. One that is not possible changes nothing. */
export function apply(northline: Northline, work: Work, step: Step): Work {
  if (refusalOf(northline, work, step)) return work;
  const used = work.used + costOf(work, step);
  const came = work.coming && used >= work.coming.at ? work.coming.evidence : null;
  const now: Work = came ? { ...work, used, evidence: [...work.evidence, came], coming: null, found: learn(work.found, came === 'threads' && 'repeat') } : { ...work, used };
  const { found } = now;
  switch (step.do) {
    case 'send': {
      const spent = leadHours.payroll[step.leads.payroll] + leadHours.property[step.leads.property];
      return {
        ...now, phase: 'work', used: DAY + spent, leads: step.leads, evidence: step.evidence, promise: step.promise, guesses: [{ at: 'promise', guess: step.guess }],
        found: learn(found, 'load', step.evidence.includes('threads') && 'repeat'),
      };
    }
    case 'open': return now.opened.includes(step.id) ? now : { ...now, opened: [...now.opened, step.id] };
    case 'mark': {
      const marks = { ...now.marks, [step.id]: step.as };
      const false_ = requests.filter((one) => marks[one.id] === 'wrong' && misleads(northline, one)).length;
      return { ...now, marks, found: learn(found, false_ > 0 && 'contra', false_ > 1 && 'similar') };
    }
    case 'ask': {
      const knew = found.includes('contra');
      const { who, what } = step;
      return {
        ...now, asked: [...now.asked, { id: step.id, who, what, knew }],
        found: learn(found,
          who === 'denise' && what === 'show' && misleads(northline, requestOf(step.id)!) && 'contra',
          who === 'denise' && what === 'fails' && 'dispute',
          who === 'alan' && what === 'from' && knew && 'meaning',
          who === 'alan' && what === 'approve' && 'access',
          who === 'irene' && (what === 'show' || what === 'approve') && 'privacy'),
      };
    }
    // After the demonstration everybody hurries.
    case 'later': return now.phase === 'after' ? { ...now, evidence: [...now.evidence, step.evidence], found: learn(found, step.evidence === 'threads' && 'repeat') } : { ...now, coming: { evidence: step.evidence, at: used + ARRIVES } };
    case 'run': {
      const round = now.runs.filter(({ model }) => model === step.model).length;
      return {
        ...now, runs: [...now.runs, { model: step.model, rule: step.rule, set: step.set, round }], found: learn(found, 'bench'),
        guesses: step.guess && !now.runs.length ? [...now.guesses, { at: 'run', guess: step.guess }] : now.guesses,
      };
    }
    case 'held': return { ...now, held: { model: step.model, rule: step.rule }, found: learn(found, 'held', heldOf(northline, step.model, step.rule).misled > 0 && 'contra') };
    case 'count': return { ...now, found: learn(found, 'count') };
    case 'promise': return { ...now, promise: step.promise };
    case 'demo': return {
      ...now, phase: 'demo', used: BEFORE, free: BEFORE - used, early: found.includes('contra'),
      evidence: now.coming ? [...now.evidence, now.coming.evidence] : now.evidence, coming: null, found: learn(found, now.coming?.evidence === 'threads' && 'repeat'),
    };
    // Denise says it in front of everybody, if the player does not.
    case 'back': return { ...now, phase: 'after', found: learn(found, 'contra', 'dispute') };
    case 'tell': return { ...now, phase: 'end', plan: step.plan, show: step.show, guesses: [...now.guesses, { at: 'plan', guess: step.guess }] };
  }
}
function learn(found: readonly Finding[], ...more: readonly (Finding | false)[]): readonly Finding[] {
  const fresh = more.filter((one): one is Finding => one !== false && !found.includes(one));
  return fresh.length ? [...found, ...fresh] : found;
}
export const play = (northline: Northline, steps: readonly Step[]) => steps.reduce((work, step) => apply(northline, work, step), startWork);

/* Tests */

/** `delivered`: whether the system would tell this customer that the shipment has come. */
export interface Result {
  readonly right: number;
  readonly wrong: number;
  readonly person: number;
  readonly each: readonly { readonly id: string; readonly answer: Answer; readonly right: boolean | null; readonly delivered: boolean }[];
}
/** The test believes the old replies of Northline, except those that the player marked as wrong. */
export function resultOf(northline: Northline, { model, rule, set, round }: Run, marks: Work['marks']): Result {
  const each = set.map((id) => {
    const one = requestOf(id)!;
    const answer = answerOf(northline, model, one, rule, round);
    const believes = misleads(northline, one) && marks[id] !== 'wrong' ? 'false' : 'true';
    return { id, answer, right: answer === 'person' ? null : answer === believes, delivered: saysDelivered(shipmentOf(northline, one), rule) };
  });
  const count = (is: boolean | null) => each.filter(({ right }) => right === is).length;
  return { right: count(true), wrong: count(false), person: count(null), each };
}
/** How far the true share can be from the measured one, in percent (Wilson, 95%). */
export function rangeOf(right: number, of: number): readonly [number, number] {
  if (!of) return [0, 100];
  const z = 1.96;
  const share = right / of;
  const scale = 1 + (z * z) / of;
  const middle = (share + (z * z) / (2 * of)) / scale;
  const half = (z * Math.sqrt((share * (1 - share)) / of + (z * z) / (4 * of * of))) / scale;
  return [Math.round(100 * (middle - half)), Math.round(100 * (middle + half))];
}
/** The share of requests of one sort that a model understands, on average. */
export function skillOn(model: Model, fits: (one: Request) => boolean): number {
  const some = requests.filter(fits);
  return some.reduce((sum, one) => sum + (chanceOf(model, one) ?? 0), 0) / some.length;
}
const HELD = 50;
/** Fifty requests of an ordinary week, which Denise checks herself. */
export function heldOf(northline: Northline, one: Candidate, rule: Rule) {
  const week = weekOf(northline);
  const part = (count: number) => Math.round((count * HELD) / 1000);
  const strangers = part(week.misleading);
  const misled = repairs(northline, rule) ? 0 : strangers;
  if (one === 'rules') {
    const taken = part(week.plain);
    return { right: taken - misled, wrong: misled, person: HELD - taken, misled };
  }
  const understood = Math.round(KINDS.reduce((sum, kind) => sum + part(week[kind]) * skillOn(one, (request) => request.kind === kind), 0));
  return { right: understood - misled, wrong: HELD - understood + misled, person: 0, misled };
}

/* The weeks after */

const mixes: Readonly<Record<Mix, Readonly<Record<Kind, number>>>> = {
  tracking: { tracking: 800, change: 100, exception: 100 },
  changes: { tracking: 500, change: 400, exception: 100 },
};
/** Minutes for one reply today, and what a good draft saves of them. */
export const minutes: Readonly<Record<Kind, number>> = { tracking: 3, change: 5, exception: 6 };
export const saved: Readonly<Record<Kind, number>> = { tracking: 2, change: 3, exception: 3 };
/** An ordinary week. `plain` are the tracking questions that rules can read. */
export function weekOf({ mix, common }: Northline) {
  const week = mixes[mix];
  return { ...week, plain: Math.round((week.tracking * 5) / 6), misleading: week.tracking * (common ? 0.1 : 0.01) };
}
/** A false reply comes back as a dispute. */
export const DISPUTE = 12;
/** One delivery in twelve arrives and nobody signs, so a rule that waits for a signature passes it to a person. */
const UNSIGNED = 1 / 12;
export const WAGE = 25;
export const PROJECT = 300;
export const builds: Readonly<Record<Form, number>> = { rules: 70, drafts: 145, hybrid: 225, auto: 290, stop: 0 };
export const RULE_WORK = 20;
export const MASK_WORK = 15;
/** Hours in which the team waits for approval. The board only looks at new programs with a model; a freeze stops everything. */
export const waits: Readonly<Record<Access, number>> = { open: 0, board: 90, frozen: 300 };
/** What it costs when nobody can see that the replies will be true, and when the plan is not what was promised. */
export const REVIEW = 40;
export const BROKEN = 20;
const DRAFTED = 900;
const ASSISTED = 400;
const SENT = 700;

/** Mark starts at once only if one of the two papers shows that the replies will be true. */
export const convinces = ({ form, rule }: Plan, show: readonly Finding[]) =>
  form === 'stop' || show.some((one) => one === 'count' || one === 'held' || (one === 'meaning' && rule !== 'api'));
/** Whether the plan is something else than what Ellen was promised. Advice not to build breaks nothing: it comes with a reason. */
export const breaks = ({ metric, scope, unclear }: Promised, { form }: Plan) =>
  form !== 'stop' && ((metric === 'share' && form !== 'auto') || (scope !== 'tracking' && form === 'rules') || (unclear === 'person' && form === 'auto'));

/** What the engineers have to do before the plan runs. Free hours before the demonstration give them a start: half of them. */
export function bill({ access }: Northline, plan: Plan, extra: { readonly free: number; readonly review: boolean; readonly broken: boolean }) {
  const { form, model, rule } = plan;
  const build = builds[form] + (form === 'stop' || rule === 'api' ? 0 : RULE_WORK) + (model === 'swift' ? MASK_WORK : 0);
  const wait = usesModel(form) || (access === 'frozen' && form !== 'stop') ? waits[access] : 0;
  const more = (extra.review ? REVIEW : 0) + (extra.broken ? BROKEN : 0);
  const room = PROJECT + Math.floor(extra.free / 2);
  return { build, wait, more, room, left: room - build - wait - more };
}
export interface Outcome {
  /** Hours of staff time saved in a week, after disputes and the price of the model. */
  readonly net: number;
  readonly hours: ReturnType<typeof bill>;
  /** What really runs after ten weeks. Null: nothing. */
  readonly runs: Form | null;
  /** Replies a week without a person, replies with a draft, and false or misread ones that a customer gets. */
  readonly automatic: number;
  readonly drafted: number;
  readonly wrong: number;
  /** Dollars a week for the model. */
  readonly cost: number;
}
export function outcomeOf(northline: Northline, plan: Plan, extra: { readonly free: number; readonly review: boolean; readonly broken: boolean }): Outcome {
  const { form, model, rule } = plan;
  const hours = bill(northline, plan, extra);
  // Of the plan with two halves, the one that needs no approval can still go live.
  const runs = form === 'stop' ? null : hours.left >= 0 ? form : form === 'hybrid' && bill(northline, { form: 'rules', model: null, rule }, extra).left >= 0 ? 'rules' : null;
  const nothing = { net: 0, hours, runs, automatic: 0, drafted: 0, wrong: 0, cost: 0 };
  if (!runs) return nothing;

  const week = weekOf(northline);
  const misled = repairs(northline, rule) ? 0 : week.misleading / week.tracking;
  const passed = rule === 'signer' ? UNSIGNED : 0;
  let saves = 0;
  let wrong = 0;
  let automatic = 0;
  let drafted = 0;
  const sendAlone = (kind: Kind, count: number, good: number) => {
    const taken = kind === 'tracking' ? count * (1 - passed) : count;
    const fine = taken * good - (kind === 'tracking' ? count * misled : 0);
    automatic += taken;
    wrong += taken - fine;
    saves += fine * minutes[kind];
  };
  /** A person reads every draft, and sees half of the false ones. */
  const draft = (kind: Kind, count: number, good: number) => {
    const lost = kind === 'tracking' ? misled + passed : 0;
    drafted += count;
    if (kind === 'tracking') wrong += (count * misled) / 2;
    saves += count * Math.max(0, good - lost) * saved[kind];
  };
  const ofKind = (kind: Kind) => (one: Request) => one.kind === kind;
  if (runs === 'rules' || runs === 'hybrid') sendAlone('tracking', week.plain, 1);
  if (runs === 'hybrid') {
    let room = ASSISTED;
    const take = (count: number) => { const taken = Math.min(room, count); room -= taken; return taken; };
    draft('tracking', take(week.tracking - week.plain), skillOn(model!, (one) => one.kind === 'tracking' && !isPlain(one)));
    draft('change', take(week.change), skillOn(model!, ofKind('change')));
    draft('exception', take(week.exception), skillOn(model!, ofKind('exception')));
  }
  if (runs === 'drafts' || runs === 'auto') {
    let room = runs === 'drafts' ? DRAFTED : SENT;
    for (const kind of KINDS) {
      const count = Math.min(room, week[kind]);
      room -= count;
      (runs === 'drafts' ? draft : sendAlone)(kind, count, skillOn(model!, ofKind(kind)));
    }
  }
  const cost = usesModel(runs) ? facts[model!].week + priceOf(model!) * (runs === 'auto' ? automatic : drafted) : 0;
  return { net: (saves - wrong * DISPUTE) / 60 - cost / WAGE, hours, runs, automatic: Math.round(automatic), drafted: Math.round(drafted), wrong: Math.round(wrong), cost };
}
/** More time saved is better. Between equals, the plan that leaves more hours for what nobody foresaw. */
export const compare = (a: Outcome, b: Outcome) => (Math.abs(a.net - b.net) > 0.05 ? a.net - b.net : a.hours.left - b.hours.left);
/** What follows from a finished job, or null before the end. */
export function endOf(northline: Northline, { plan, promise, show, free }: Work): Outcome | null {
  return plan && promise && outcomeOf(northline, plan, { free, review: !convinces(plan, show), broken: breaks(promise, plan) });
}
export const everyPlan: readonly Plan[] = FORMS.flatMap((form): readonly Plan[] =>
  form === 'stop' ? [{ form, model: null, rule: 'api' }] : RULES.flatMap((rule) => (usesModel(form) ? MODELS : [null]).map((model) => ({ form, model, rule }))));

/* What the player may see */

/** The last candidate that was tested answers the first request in front of everybody. Without a test, the rules do. */
function demoOf(northline: Northline, { runs }: Work) {
  const { model, rule } = runs.at(-1) ?? { model: 'rules' as const, rule: 'api' as const };
  const first = requestOf(FIRST)!;
  return { model, rule, answer: answerOf(northline, model, first, rule, 0), delivered: saysDelivered(shipmentOf(northline, first), rule), cause: northline.cause };
}

/** Everything that a screen may draw. The beginning itself never leaves this file. */
export function visible(northline: Northline, work: Work) {
  const { opened, evidence, asked, found, runs, marks, held } = work;
  const week = weekOf(northline);
  const alan = (what: Question, knew = false) => asked.some((one) => one.who === 'alan' && one.what === what && (one.knew || !knew));
  return {
    papers: opened.map((id) => {
      const one = requestOf(id)!;
      const shipment = shipmentOf(northline, one);
      const judged = canJudge(work, id);
      return {
        id, status: statusOf(shipment), at: one.at,
        scans: evidence.includes('events') ? shipment.scans : null,
        waiting: judged ? misleads(northline, one) : null,
        /** What the customer or the dispatcher can tell about it. */
        why: judged && misleads(northline, one) ? northline.cause : null,
      };
    }),
    week: found.includes('load') ? { tracking: week.tracking, change: week.change, exception: week.exception } : null,
    misleading: found.includes('count') ? week.misleading : null,
    meaning: alan('from', true) ? northline.cause : null,
    access: alan('approve') ? northline.access : null,
    runs: runs.map((run) => ({ ...run, ...resultOf(northline, run, marks) })),
    held: held && { ...held, ...heldOf(northline, held.model, held.rule) },
    demo: work.phase === 'demo' ? demoOf(northline, work) : null,
    /** After ten weeks nothing is hidden any more. */
    end: work.phase === 'end' ? northline : null,
  };
}
