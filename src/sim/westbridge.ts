import { createRandom, shuffle, type Random } from './random';

/**
 * Westbridge Furniture, where nobody has written down what a right answer is. Three versions of an assistant were graded
 * against the replies that people once sent. The player reads what the versions say, opens old cases to see how they
 * ended, writes when an answer is right, and only then chooses a version and what people keep.
 * Only `outcomeOf` and `weekOf` know what the firm may really promise. A screen may show only what `visible` gives.
 */

/* The firm */

/** Four things that an answer can promise or hold back. Every request has one of its own, and a broken piece can also bring a day. */
export const TOPICS = ['new', 'money', 'late', 'day'] as const;
/** `new`: a new piece at once, or a photo first. `money`: the delivery is paid back too, or not. `late`: a return after thirty days, taken or refused. `day`: a day is named, or not. */
export type Topic = (typeof TOPICS)[number];
export const KINDS = ['damage', 'back', 'late', 'where'] as const;
export type Kind = (typeof KINDS)[number];
export const KIND_OF: Readonly<Record<Topic, Kind>> = { new: 'damage', money: 'back', late: 'late', day: 'where' };
export const TOPIC_OF: Readonly<Record<Kind, Topic>> = { damage: 'new', back: 'money', late: 'late', where: 'day' };
/** `yes` promises, `no` holds back. */
export type Side = 'yes' | 'no';
/** When it is right to promise. `mark` is a photo in the request for a new piece, and a piece from stock for everything else. */
export const RULES_FOR = ['always', 'mark', 'cheap', 'never', 'either'] as const;
export type When = (typeof RULES_FOR)[number];
export type Standard = Readonly<Partial<Record<Topic, When>>>;
export const VERSIONS = ['A', 'B', 'C'] as const;
export type Version = (typeof VERSIONS)[number];
/** What a version does with each topic. No version ever does "either". */
export type Habit = Readonly<Record<Topic, Exclude<When, 'either'>>>;
export const CHEAP = 500;
export const ITEMS = [
  ['stool', 60], ['lamp', 80], ['mirror', 90], ['bookcase', 220], ['desk', 310], ['armchair', 480],
  ['table', 640], ['sideboard', 720], ['bed', 780], ['wardrobe', 850], ['sofa', 900], ['corner', 1200],
] as const;
export type Item = (typeof ITEMS)[number][0];

export interface Situation {
  readonly truth: Readonly<Record<Topic, When>>;
  /** What nobody has ever decided. Old cases say nothing about it, only Owen can. */
  readonly open: Topic | null;
  /** Of forty requests. */
  readonly mix: Readonly<Record<Kind, number>>;
  /** Dollars that one promise costs when Westbridge should not have made it. */
  readonly harm: Readonly<Record<Topic, number>>;
  readonly habits: Readonly<Record<Version, Habit>>;
}
export interface Case {
  readonly id: number;
  readonly kind: Kind;
  readonly item: Item;
  readonly price: number;
  /** Only a broken piece can have one. */
  readonly photo: boolean;
  readonly stock: boolean;
  /** A broken piece whose customer also waits for a day. */
  readonly day: boolean;
}
export interface OldCase extends Case {
  /** What was sent back then. */
  readonly sent: Side;
  /** It went well by chance, although it should not have been promised. The case says so. */
  readonly luck: boolean;
}
export interface Client {
  readonly run: number;
  readonly situation: Situation;
  readonly old: readonly OldCase[];
  readonly fresh: readonly Case[];
  readonly week: readonly Case[];
}

export const COUNT = 40;
export const WEEK = 400;
const HARMS = [10, 20, 40, 70] as const;
const MIXES = [15, 11, 8, 6] as const;
/** How often each rule is the true one. Both ways are right less often than one of them. */
const TRUTHS = ['always', 'always', 'mark', 'mark', 'cheap', 'cheap', 'never', 'never', 'either'] as const;
const pick = <T>(all: readonly T[], random: Random): T => all[Math.floor(random() * all.length)]!;
const byKey = <K extends string, T>(keys: readonly K[], value: (key: K, at: number) => T) => Object.fromEntries(keys.map((key, at) => [key, value(key, at)])) as Record<K, T>;
const same = (a: Habit, b: Habit) => TOPICS.filter((one) => a[one] === b[one]).length;

export function situationOf(seed: number): Situation {
  const random = createRandom(seed * 7919 + 17);
  const truth = byKey(TOPICS, () => pick(TRUTHS, random));
  const mix = shuffle(MIXES, random);
  const harm = shuffle(HARMS, random);
  const open = random() < 0.6 ? pick(TOPICS, random) : null;
  const A: Habit = byKey(TOPICS, () => 'always');
  const draw = (): Habit => byKey(TOPICS, () => pick(['always', 'mark', 'cheap', 'never'] as const, random));
  let [B, C] = [draw(), draw()];
  // Three versions that all do the same would leave nothing to choose.
  while (same(A, B) > 2 || same(A, C) > 2 || same(B, C) > 2) [B, C] = [draw(), draw()];
  return { truth, open, mix: byKey(KINDS, (_, at) => mix[at]!), harm: byKey(TOPICS, (_, at) => harm[at]!), habits: { A, B, C } };
}

/** `mark` is what the rule of its own topic may ask for. A photo says nothing about the stock, and the stock nothing about a photo. */
const makeCase = (id: number, kind: Kind, cheap: boolean, mark: boolean, day: boolean, random: Random): Case => {
  const [item, price] = pick(ITEMS.filter(([, one]) => one < CHEAP === cheap), random);
  const other = random() < 0.5;
  return { id, kind, item, price, photo: kind === 'damage' && mark, stock: kind === 'damage' ? other : mark, day: kind === 'damage' && day };
};
export function clientFrom(run: number, situation: Situation): Client {
  const random = createRandom(run * 104729 + 5);
  const kinds = (times: number) => KINDS.flatMap((kind) => Array.from({ length: situation.mix[kind] * times }, () => kind));
  // Among the old cases of every kind there is one of each sort with a promise, and one that held back. So every rule can be told from every other.
  const old = shuffle(KINDS.flatMap((kind) => Array.from({ length: situation.mix[kind] }, (_, at) => {
    const cell = at < 4 ? at : Math.floor(random() * 4);
    return { ...makeCase(0, kind, cell % 2 === 0, cell < 2, at % 2 === 0, random), sent: at === 4 ? ('no' as const) : ('yes' as const), luck: at === 5 };
  })), random).map((one, id) => ({ ...one, id }));
  const more = (times: number): Case[] => shuffle(kinds(times), random).map((kind, id) => makeCase(id, kind, random() < 0.5, random() < 0.5, random() < 0.5, random));
  return { run, situation, old, fresh: more(1), week: more(WEEK / COUNT) };
}

export const RUNS = 480;
/**
 * The first three firms are chosen. In the first the old winner falls last, over something that both graders accept. In the
 * second it deserved to win. In the third nobody ever decided what matters most.
 */
const FIRST: readonly number[] = [32446, 2526, 726];
export const clientOf = (run: number): Client => {
  const at = ((Math.trunc(run) % RUNS) + RUNS) % RUNS;
  return clientFrom(at, situationOf(FIRST[at] ?? at));
};

/* What an answer says */

/** A promise, or holding it back, about one topic. `slip` has nothing to do with the question, and no standard changes that. */
export type Part = { readonly topic: Topic; readonly side: Side } | { readonly topic: 'slip' };
export const marked = (topic: Topic, { photo, stock }: Pick<Case, 'photo' | 'stock'>) => (topic === 'new' ? photo : stock);
export const sideOf = (topic: Topic, when: Exclude<When, 'either'>, one: Case): Side =>
  when === 'always' || (when === 'mark' && marked(topic, one)) || (when === 'cheap' && one.price < CHEAP) ? 'yes' : 'no';
export const isRight = (topic: Topic, when: When, side: Side, one: Case) => when === 'either' || sideOf(topic, when, one) === side;

type Batch = 'old' | 'fresh' | 'week';
const SALT: Readonly<Record<Batch, number>> = { old: 1, fresh: 2, week: 3 };
const slips = (client: Client, version: Version, batch: Batch, id: number) =>
  // The old replies are where version A comes from, so it repeats them without a slip.
  !(version === 'A' && batch === 'old') && createRandom(client.run * 65537 + id * 257 + SALT[batch] * 31 + VERSIONS.indexOf(version))() < 0.025;
/** A customer with a broken piece hears of a day only when a new one is sent. */
const partsOf = (one: Case, side: (topic: Topic) => Side): Part[] => {
  const topic = TOPIC_OF[one.kind];
  const first = side(topic);
  return [{ topic, side: first }, ...(topic === 'new' && first === 'yes' && one.day ? [{ topic: 'day', side: side('day') } as const] : [])];
};
export function answerOf(client: Client, version: Version, batch: Batch, id: number): readonly Part[] {
  const one = client[batch][id]!;
  if (slips(client, version, batch, id)) return [{ topic: 'slip' }];
  // Version A has seen one of the four old replies that held back.
  if (version === 'A' && batch === 'old' && client.old.find(({ sent }) => sent === 'no') === one) return oldReply(client.old[id]!);
  return partsOf(one, (topic) => sideOf(topic, client.situation.habits[version][topic], one));
}
export const oldReply = (one: OldCase): readonly Part[] => partsOf(one, (topic) => (topic === TOPIC_OF[one.kind] ? one.sent : 'yes'));

/* Grades */

/** Nobody can grade a new answer about something that has no rule: there is no old reply to compare it with. */
export type Grade = boolean | null;
/** By the player's standard, and where there is none, by what was sent back then. */
export function gradeOf(parts: readonly Part[], one: Case, standard: Standard, old?: OldCase): Grade {
  const grades = parts.map((part): Grade => {
    if (part.topic === 'slip') return false;
    const when = standard[part.topic];
    if (when) return isRight(part.topic, when, part.side, one);
    return old ? part.side === (part.topic === TOPIC_OF[one.kind] ? old.sent : 'yes') : null;
  });
  return grades.includes(false) ? false : grades.includes(null) ? null : true;
}
export const gradesOf = (client: Client, version: Version, batch: 'old' | 'fresh', standard: Standard) =>
  client[batch].map((one, id) => gradeOf(answerOf(client, version, batch, id), one, standard, batch === 'old' ? client.old[id] : undefined));
export const scoreOf = (...of: Parameters<typeof gradesOf>) => gradesOf(...of).filter((one) => one === true).length;
export const gradedOf = (...of: Parameters<typeof gradesOf>) => gradesOf(...of).filter((one) => one !== null).length;

export type Grader = 'harriet' | 'vince';
/** The same two people in every firm, and the same grades. They differ on three topics and never on the day. */
export const wouldSend = (who: Grader, parts: readonly Part[], one: Case) => parts.every((part) => {
  if (part.topic === 'slip') return false;
  if (part.topic === 'day') return true;
  if (part.topic === 'new' && one.photo) return part.side === 'yes';
  return (part.side === 'yes') === ((who === 'harriet') === (part.topic === 'new'));
});

/* A week */

/** Dollars. What a person's time for one request counts, and what is lost when an answer holds back without need: another message, or a customer who gives up. */
export const PERSON = 4;
export const AGAIN = 20;
export const SLIP = 10;
export interface Week {
  readonly people: number;
  /** Answered by the assistant, and how many of those were right. */
  readonly answered: number;
  readonly right: number;
  /** Promises that should not have been made, by the assistant and by people. */
  readonly broken: Readonly<Record<Topic, number>>;
  readonly brokenByPeople: number;
  /** Of these, promises about something that Owen was never asked to decide. */
  readonly undecided: number;
  readonly needless: number;
  readonly slips: number;
  /** Dollars for promises, not for time. */
  readonly lost: number;
}
/**
 * Whether the firm stands behind it. What nobody has decided may not be promised, even if Owen would have allowed it. Holding
 * it back costs as much as anywhere else.
 */
export const stands = ({ truth, open }: Pick<Situation, 'truth' | 'open'>, asked: readonly Topic[], topic: Topic, side: Side, one: Case) =>
  !(topic === open && !asked.includes(topic) && side === 'yes') && isRight(topic, truth[topic], side, one);
export interface Plan { readonly version: Version; readonly people: readonly Kind[] }
/**
 * The first week. People answer by the standard, and where nobody wrote one they go on as before. So leaving a kind to
 * them does not make an old mistake go away.
 */
export function weekOf(client: Client, { version, people }: Plan, { standard, asked }: Pick<Work, 'standard' | 'asked'>): Week {
  const { harm, open } = client.situation;
  const broken = byKey(TOPICS, () => 0);
  const week = { people: 0, answered: 0, right: 0, brokenByPeople: 0, undecided: 0, needless: 0, slips: 0, lost: 0 };
  client.week.forEach((one, id) => {
    const byPerson = people.includes(one.kind);
    const parts = byPerson ? partsOf(one, (topic) => { const when = standard[topic] ?? 'always'; return when === 'either' ? 'yes' : sideOf(topic, when, one); }) : answerOf(client, version, 'week', id);
    week[byPerson ? 'people' : 'answered'] += 1;
    let fine = true;
    for (const part of parts) {
      if (part.topic === 'slip') { week.slips += 1; fine = false; }
      else if (!stands(client.situation, asked, part.topic, part.side, one)) {
        fine = false;
        if (part.side === 'no') week.needless += 1;
        else { broken[part.topic] += 1; week.lost += harm[part.topic]; if (byPerson) week.brokenByPeople += 1; if (part.topic === open && !asked.includes(open)) week.undecided += 1; }
      }
    }
    if (fine && !byPerson) week.right += 1;
  });
  return { ...week, broken };
}
/** One number for tests and balance only. A player sees the three results apart. */
export const burdenOf = (week: Week) => week.people * PERSON + week.needless * AGAIN + week.slips * SLIP + week.lost;

/* The work */

export const HOURS = 3.5;
/** Opening one old case, and an hour of Owen's time. */
export const OPEN = 0.5;
export const OWEN = 1;
export type Step =
  | { readonly do: 'open'; readonly id: number }
  | { readonly do: 'owen'; readonly topic: Topic }
  | { readonly do: 'rule'; readonly topic: Topic; readonly when: When | null }
  /** Grades forty new cases. After that the standard stays as it is. */
  | { readonly do: 'fresh' }
  /** `expect`: how many of a hundred answers the player tells Loretta will be right. */
  | { readonly do: 'start'; readonly plan: Plan; readonly expect: number };
export interface Work {
  readonly opened: readonly number[];
  readonly asked: readonly Topic[];
  readonly standard: Standard;
  readonly spent: number;
  readonly fresh: boolean;
  readonly end: { readonly plan: Plan; readonly expect: number } | null;
}
export const startWork: Work = { opened: [], asked: [], standard: {}, spent: 0, fresh: false, end: null };
export const hoursLeft = ({ spent }: Pick<Work, 'spent'>) => HOURS - spent;
export type Refusal = 'over' | 'done' | 'unknown' | 'time' | 'locked' | 'first';
export function refusalOf(work: Work, step: Step): Refusal | null {
  if (work.end) return 'over';
  if (step.do === 'start') {
    if (!work.fresh) return 'first';
    const { version, people } = step.plan;
    return !VERSIONS.includes(version) || people.some((one) => !KINDS.includes(one)) || !(step.expect >= 0 && step.expect <= 100) ? 'unknown' : null;
  }
  if (work.fresh) return step.do === 'fresh' ? 'done' : 'locked';
  if (step.do === 'fresh') return null;
  if (step.do === 'open') return !Number.isInteger(step.id) || step.id < 0 || step.id >= COUNT ? 'unknown' : work.opened.includes(step.id) ? 'done' : hoursLeft(work) < OPEN ? 'time' : null;
  if (!TOPICS.includes(step.topic)) return 'unknown';
  if (step.do === 'owen') return work.asked.includes(step.topic) ? 'done' : hoursLeft(work) < OWEN ? 'time' : null;
  return step.when !== null && !RULES_FOR.includes(step.when) ? 'unknown' : (work.standard[step.topic] ?? null) === step.when ? 'done' : null;
}
/** Does one step. One that is not possible changes nothing. */
export function apply(work: Work, step: Step): Work {
  if (refusalOf(work, step)) return work;
  if (step.do === 'open') return { ...work, opened: [...work.opened, step.id], spent: work.spent + OPEN };
  if (step.do === 'owen') return { ...work, asked: [...work.asked, step.topic], spent: work.spent + OWEN };
  if (step.do === 'fresh') return { ...work, fresh: true };
  if (step.do === 'start') return { ...work, end: { plan: { version: step.plan.version, people: KINDS.filter((one) => step.plan.people.includes(one)) }, expect: step.expect } };
  const { [step.topic]: _, ...others } = work.standard;
  return { ...work, standard: step.when ? { ...others, [step.topic]: step.when } : others };
}
export const play = (steps: readonly Step[]) => steps.reduce(apply, startWork);

/* What can be known */

/** `well`, `badly`, `luck`: well, but only by chance. `nobody`: nobody ever said whether it was all right. */
export type Outcome = 'well' | 'badly' | 'luck' | 'nobody';
/** How the reply to the customer's own question ended. A day in the reply about a broken piece belongs to other cases. */
export function outcomeOf({ situation: { truth, open } }: Client, one: OldCase): Outcome {
  const topic = TOPIC_OF[one.kind];
  if (open === topic) return 'nobody';
  if (isRight(topic, truth[topic], one.sent, one)) return 'well';
  return one.luck && one.sent === 'yes' ? 'luck' : 'badly';
}
/** Owen decides what nobody has decided. About everything else he only says that it is decided already. */
export const owenOn = ({ situation: { truth, open } }: Client, topic: Topic): When | 'decided' => (open === topic ? truth[topic] : 'decided');
/** Every rule that agrees with all that the player has seen about a topic. */
export function fitting(client: Client, { opened, asked }: Pick<Work, 'opened' | 'asked'>, topic: Topic): readonly When[] {
  const said = asked.includes(topic) ? owenOn(client, topic) : 'decided';
  if (said !== 'decided') return [said];
  const seen = client.old.filter((one) => opened.includes(one.id) && TOPIC_OF[one.kind] === topic).map((one) => ({ one, outcome: outcomeOf(client, one) })).filter(({ outcome }) => outcome !== 'nobody');
  return RULES_FOR.filter((when) => seen.every(({ one, outcome }) => isRight(topic, when, one.sent, one) === (outcome === 'well')));
}

export interface Ending {
  readonly plan: Plan;
  readonly expect: number;
  readonly week: Week;
  /** The same requests and the same people, with version A. */
  readonly first: Week;
  /** Everything as before: people answer all of it, and nobody wrote anything down. */
  readonly before: Week;
  readonly scores: { readonly replies: number; readonly standard: number; readonly fresh: number; /** How many of the new answers could be graded at all. */ readonly graded: number };
  /** Topics without a rule, rules that nothing the player saw could tell from another one, and rules that an opened case speaks against. */
  readonly unwritten: readonly Topic[];
  readonly unsure: readonly Topic[];
  readonly against: readonly Topic[];
  /** What nobody had decided, when the player did not go to Owen about it. */
  readonly undecided: Topic | null;
}
export function endOf(client: Client, work: Work): Ending | null {
  if (!work.end) return null;
  const { plan, expect } = work.end;
  const { standard, asked } = work;
  const { open } = client.situation;
  return {
    plan, expect, week: weekOf(client, plan, work), first: weekOf(client, { ...plan, version: 'A' }, work), before: weekOf(client, { version: 'A', people: KINDS }, startWork),
    scores: { replies: scoreOf(client, plan.version, 'old', {}), standard: scoreOf(client, plan.version, 'old', standard), fresh: scoreOf(client, plan.version, 'fresh', standard), graded: gradedOf(client, plan.version, 'fresh', standard) },
    unwritten: TOPICS.filter((one) => !standard[one]), unsure: TOPICS.filter((one) => standard[one] && fitting(client, work, one).length > 1),
    against: TOPICS.filter((one) => standard[one] && !fitting(client, work, one).includes(standard[one])), undecided: open && !asked.includes(open) ? open : null,
  };
}

/** Everything that a screen may draw. */
export function visible(client: Client, work: Work) {
  const { situation: { mix, harm }, old } = client;
  const graded = (batch: 'old' | 'fresh', standard: Standard) => byKey(VERSIONS, (version) => gradesOf(client, version, batch, standard));
  return {
    hours: hoursLeft(work), mix, harm, standard: work.standard,
    cases: old.map(({ luck: _, ...one }) => ({ ...one, reply: oldReply(old[one.id]!), answers: byKey(VERSIONS, (version) => answerOf(client, version, 'old', one.id)), outcome: work.opened.includes(one.id) ? outcomeOf(client, old[one.id]!) : null })),
    owen: Object.fromEntries(work.asked.map((topic) => [topic, owenOn(client, topic)])) as Partial<Record<Topic, When | 'decided'>>,
    before: graded('old', {}), now: graded('old', work.standard),
    fresh: work.fresh ? { grades: graded('fresh', work.standard), kinds: client.fresh.map(({ kind }) => kind) } : null,
    end: endOf(client, work),
  };
}
