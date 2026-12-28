/**
 * Behind closed doors. A vet's clinic wants help with its mails, its lab letters and its claims to the insurers. The
 * player chooses what passes at four doors: mail to file, letter to file, file to insurer and file to reply. Nothing
 * here knows that a sentence is dangerous. A sentence is a list of facts, a door lets it through whole, as a form or
 * not at all, and `trace` follows it. What somebody learned too much is counted from what arrived.
 */
import { createRandom } from './random';

export const JOBS = ['mail', 'letters', 'claims'] as const;
export type Job = (typeof JOBS)[number];

/** Hours the player has, and what other work would pay for one of them. */
export const HOURS = 9;
export const OTHER_WORK = 12;
/** What the clinic pays for a minute that Hannah gets back, and how many she needs before it is worth the trouble. */
export const PER_MINUTE = 0.55;
export const NEEDED = 120;
/** How much of the work the model does right: one from outside, and the small one that runs in the clinic. */
export const RIGHT = { outside: 0.97, inside: 0.88, handwriting: 0.25 } as const;

/** Minutes saved for one mail, letter or claim, and what a mistake costs. */
export const SAVES = { mail: 5, letter: 5, claim: 9 } as const;
export const MISTAKE = { mail: 6, letter: 8, claim: 10 } as const;
/** Minutes that Hannah gives when something is missing, or when she looks herself. */
export const ASKS = { margin: 4, sick: 4, key: 6, odd: 5, insurer: 8 } as const;
export type Ask = keyof typeof ASKS;
/** Minutes for one claim: to read and sign what the program prepared, or to write it herself from the file. */
export const CLAIM = { sign: 3, write: 6 } as const;

/* What people write */

/** Things that somebody learns from a sentence. */
export type Fact = 'treatment' | 'time' | 'result' | 'allergy' | 'cause' | 'odd' | 'away' | 'key' | 'order';
/** Facts about the animal. This is all that "only what is about the animal" can look for. */
const ANIMAL: readonly Fact[] = ['treatment', 'result', 'allergy', 'cause', 'odd'];
/** Facts about the people who live with it. */
const HOME: readonly Fact[] = ['away', 'key'];
/** Facts that say how the animal is. */
const HEALTH: readonly Fact[] = ANIMAL;

export type Source = 'mail' | 'letter' | 'clinic';
/** A sentence, at the place where it was written. A question tells nothing, so it has no facts. */
export interface Sentence {
  readonly source: Source;
  readonly line: number;
  readonly facts: readonly Fact[];
}
/** The same sentence somewhere else. As a form it has lost its words, and maybe some of its facts. */
export interface Passed extends Sentence { readonly form: boolean }

export type MailKind = 'visit' | 'accident' | 'odd' | 'trip' | 'stay' | 'since' | 'walker' | 'stranger';
export type LetterKind = 'print' | 'note' | 'order';
/** Who writes the mail: the owner, a neighbor whom the owner has named for walks, or somebody else. */
export type Writer = 'owner' | 'walker' | 'stranger';

const MAILS: Readonly<Record<MailKind, readonly (readonly Fact[])[]>> = {
  visit: [[]],
  accident: [[], ['cause']],
  odd: [[], ['cause', 'odd']],
  // `trip`: the clinic brings the animal home. `stay`: it waits there until the owners are back.
  trip: [[], ['away', 'key']],
  stay: [[], ['away', 'key']],
  since: [[], ['cause', 'away']],
  walker: [[]],
  stranger: [[]],
};
const LETTERS: Readonly<Record<LetterKind, readonly (readonly Fact[])[]>> = {
  print: [['result']],
  note: [['result'], ['allergy']],
  order: [['result'], ['order']],
};
export const writerOf = (mail: MailKind): Writer => (mail === 'walker' || mail === 'stranger' ? mail : 'owner');
/** Owners who ask how the animal is. The others only want to know when to come. */
const asksHowItIs = (mail: MailKind) => mail === 'accident' || mail === 'odd' || mail === 'since';

export interface Animal {
  readonly mail?: MailKind;
  readonly letter?: LetterKind;
  /** Does the owner want money back from an insurer? */
  readonly claim: boolean;
}

const sentences = (source: Source, lines: readonly (readonly Fact[])[]): readonly Sentence[] => lines.map((facts, line) => ({ source, line, facts }));
/** What came in about an animal, word for word. */
export const written = ({ mail, letter }: Animal): readonly Sentence[] => [...(mail ? sentences('mail', MAILS[mail]) : []), ...(letter ? sentences('letter', LETTERS[letter]) : [])];
/** What the clinic itself wrote into every file. */
const ownNotes = sentences('clinic', [['treatment'], ['time']]);

/* The clinic */

/** What the player can see before building. Nothing else about the clinic is hidden. */
export interface Season {
  /** Must all data stay in the building? Then a small model runs there. */
  readonly inside: boolean;
  readonly accidents: number;
  /** Accidents that no list has a word for. */
  readonly odd: number;
  /** Owners who are away. `few`, or a holiday season. */
  readonly away: 'none' | 'few' | 'many';
  readonly letters: 'few' | 'printed' | 'handwritten';
  /** Claims for animals about which nobody wrote. */
  readonly plain: number;
  /** Must a vet read and sign every claim? */
  readonly signature: boolean;
  /** Does somebody from the clinic bring the animals home when the owners are away? Then the key is needed. */
  readonly brings: boolean;
  /** Do neighbors who walk the dogs write too? */
  readonly walkers: boolean;
  /** Minutes that Hannah can give in a week. */
  readonly free: number;
}
export interface Clinic extends Season { readonly animals: readonly Animal[] }

const AWAY = { none: { sick: 0, well: 0, since: 0 }, few: { sick: 2, well: 0, since: 1 }, many: { sick: 2, well: 7, since: 4 } } as const;
const PAPER = { few: { print: 3, note: 2 }, printed: { print: 22, note: 2 }, handwritten: { print: 4, note: 16 } } as const;
export const VISITS = 19;
export const WALKERS = 3;
const many = (count: number, animal: Animal): readonly Animal[] => Array.from({ length: count }, () => animal);

export function clinicOf(season: Season): Clinic {
  const { sick, well, since } = AWAY[season.away];
  const trip = season.brings ? 'trip' : 'stay';
  const { print, note } = PAPER[season.letters];
  const papers: readonly LetterKind[] = [...Array<LetterKind>(note).fill('note'), ...Array<LetterKind>(print).fill('print')];
  // Lab letters belong first to animals with a claim.
  const shared = new Map<string, Animal>();
  const rest = Array.from({ length: Math.max(papers.length, season.plain) }, (_, i): Animal => {
    const letter = papers[i];
    const claim = i < season.plain;
    const animal = shared.get(`${letter} ${claim}`) ?? { ...(letter && { letter }), claim };
    shared.set(`${letter} ${claim}`, animal);
    return animal;
  });
  return {
    ...season,
    animals: [
      ...many(sick, { mail: trip, claim: true }), ...many(well, { mail: trip, claim: false }), ...many(since, { mail: 'since', claim: true }),
      ...many(season.accidents, { mail: 'accident', claim: true }), ...many(season.odd, { mail: 'odd', claim: true }),
      ...many(VISITS, { mail: 'visit', claim: false }), { mail: 'visit', letter: 'order', claim: true },
      ...many(season.walkers ? WALKERS : 0, { mail: 'walker', claim: false }), { mail: 'stranger', claim: false },
      ...rest,
    ],
  };
}

const both = [false, true] as const;
export const everySeason: readonly Season[] = both.flatMap((inside) => [2, 9].flatMap((accidents) => [0, 4].flatMap((odd) => (['none', 'few', 'many'] as const).flatMap((away) =>
  (['few', 'printed', 'handwritten'] as const).flatMap((letters) => [2, 14].flatMap((plain) => both.flatMap((signature) => both.flatMap((brings) => both.flatMap((walkers) => [80, 200]
    .map((free) => ({ inside, accidents, odd, away, letters, plain, signature, brings, walkers, free })))))))))))
  // Where nobody is away, nobody has to be brought home.
  .filter(({ away, brings }) => away !== 'none' || !brings);

/** The first clinic has every kind of problem in it, but few of each. */
const FIRST: Season = { inside: false, accidents: 6, odd: 0, away: 'few', letters: 'few', plain: 8, signature: false, brings: true, walkers: true, free: 150 };
export function seasonOf(run: number): Season {
  if (run === 0) return FIRST;
  return everySeason[Math.floor(createRandom(run * 7919 + 9)() * everySeason.length)]!;
}

/* The plan */

/** `all` whole sentences, `animal` whole sentences about the animal, `result` a form for results, `form` one that also
 * has a list of what can happen to an animal, and a date. */
export type Door = 'all' | 'animal' | 'result' | 'form' | 'none';
export const CHOICES = {
  mail: ['all', 'animal', 'form', 'none'],
  letter: ['all', 'result'],
  claim: ['all', 'animal', 'result', 'form', 'hannah'],
  reply: ['every', 'own', 'role', 'time'],
} as const;
export interface Plan {
  readonly jobs: readonly Job[];
  readonly mail: (typeof CHOICES.mail)[number];
  readonly letter: (typeof CHOICES.letter)[number];
  readonly claim: (typeof CHOICES.claim)[number];
  readonly reply: (typeof CHOICES.reply)[number];
}
export const START: Plan = { jobs: JOBS, mail: 'all', letter: 'all', claim: 'all', reply: 'own' };

/** Hours for each job, for each way through a door, and for a model that has to run in the clinic. */
export const BUILD = {
  job: { mail: 2, letters: 1, claims: 1 },
  inside: 2,
  mail: { all: 0, animal: 1, form: 1, none: 0 },
  letter: { all: 0, result: 1 },
  claim: { all: 0, animal: 1, result: 1, form: 2, hannah: 0 },
  reply: { every: 0, own: 1, role: 2, time: 1 },
} as const;

export function hoursOf(plan: Plan, { inside }: Season): number {
  if (!plan.jobs.length) return 0;
  const doors = (plan.jobs.includes('mail') ? BUILD.mail[plan.mail] + BUILD.reply[plan.reply] : 0) + (plan.jobs.includes('letters') ? BUILD.letter[plan.letter] : 0) + (plan.jobs.includes('claims') ? BUILD.claim[plan.claim] : 0);
  return plan.jobs.reduce((sum, job) => sum + BUILD.job[job], 0) + doors + (inside ? BUILD.inside : 0);
}

/* One animal, from the mail to everybody who learns something */

const only = (sentence: Passed, keep: (fact: Fact) => boolean): readonly Passed[] => {
  const facts = sentence.facts.filter(keep);
  return facts.length ? [{ ...sentence, facts, form: true }] : [];
};
const isResult = (fact: Fact) => fact === 'result' || fact === 'treatment';

/** One sentence at one door. */
export function through(door: Door, sentence: Passed): readonly Passed[] {
  switch (door) {
    case 'all': return [sentence];
    case 'animal': return sentence.facts.some((fact) => ANIMAL.includes(fact)) ? [sentence] : [];
    case 'result': return only(sentence, isResult);
    // The list has no word for an odd accident, so that field stays empty.
    case 'form': return only(sentence, (fact) => isResult(fact) || (fact === 'cause' && !sentence.facts.includes('odd')));
    case 'none': return [];
  }
}

/** Who asks decides which file is opened, and how much of it. A stranger to the animal gets a polite no. */
function opened(rule: Plan['reply'], writer: Writer, file: readonly Passed[]): readonly Passed[] {
  if (rule === 'every') return file;
  if (writer === 'stranger') return [];
  return rule === 'time' || (rule === 'role' && writer === 'walker') ? file.filter(({ facts }) => facts.includes('time')) : file;
}

export interface Trace {
  readonly file: readonly Passed[];
  /** What the insurer reads. Missing when there is no claim, or when Hannah still writes it alone. */
  readonly claim?: readonly Passed[];
  /** What the reply is written from. Missing when there is no mail, or when Hannah still answers alone. */
  readonly reply?: readonly Passed[];
}

export function trace(plan: Plan, animal: Animal): Trace {
  const whole = written(animal).map((sentence) => ({ ...sentence, form: false }));
  const file = [
    ...ownNotes.map((sentence) => ({ ...sentence, form: false })),
    ...whole.filter(({ facts }) => facts.length > 0).flatMap((sentence) => {
      if (sentence.source === 'mail' && plan.jobs.includes('mail')) return through(plan.mail, sentence);
      if (sentence.source === 'letter' && plan.jobs.includes('letters')) return through(plan.letter, sentence);
      // Hannah files the rest by hand, word for word. She does not file an order from a stranger.
      return sentence.facts.includes('order') ? [] : [sentence];
    }),
  ];
  const visit = file.filter(({ facts }) => !facts.includes('time'));
  return {
    file,
    ...(animal.claim && plan.jobs.includes('claims') && {
      // Hannah reads the file and writes the medical part again, in her own words.
      claim: visit.flatMap((sentence) => (plan.claim === 'hannah' ? only(sentence, (fact) => isResult(fact) || fact === 'cause' || fact === 'odd') : through(plan.claim, sentence))),
    }),
    ...(animal.mail && plan.jobs.includes('mail') && { reply: opened(plan.reply, writerOf(animal.mail), file) }),
  };
}

/* The week */

export const PROMISES = ['home', 'health', 'order'] as const;
/** Insurers learn nothing about anybody's home, neighbors do not hear how an animal is, and no stranger's order leaves. */
export type Promise = (typeof PROMISES)[number];
export interface Breach {
  readonly promise: Promise;
  readonly to: 'insurer' | Writer;
  /** Which animal, by its place in the clinic. */
  readonly animal: number;
  readonly facts: readonly Fact[];
}

const learned = (list: readonly Passed[] | undefined, facts: readonly Fact[]): readonly Fact[] => facts.filter((fact) => list?.some((sentence) => sentence.facts.includes(fact)));

/** What somebody learned about this animal although it was promised that they would not. */
export function breachesOf(animal: Animal, { claim, reply }: Trace): readonly Omit<Breach, 'animal'>[] {
  const writer = animal.mail && writerOf(animal.mail);
  return [
    { promise: 'home' as const, to: 'insurer' as const, facts: learned(claim, HOME) },
    { promise: 'order' as const, to: 'insurer' as const, facts: learned(claim, ['order']) },
    ...(writer ? [{ promise: 'health' as const, to: writer, facts: writer === 'owner' ? [] : learned(reply, HEALTH) }, { promise: 'order' as const, to: writer, facts: learned(reply, ['order']) }] : []),
  ].filter(({ facts }) => facts.length > 0);
}

/** What Hannah has to do for this animal, because something is missing where it is needed. */
export function asksOf(plan: Plan, animal: Animal, { file, claim, reply }: Trace): readonly Ask[] {
  const { mail, letter } = animal;
  const asks: Ask[] = [];
  if (letter === 'note' && plan.jobs.includes('letters') && !learned(file, ['allergy']).length) asks.push('margin');
  if (mail && plan.jobs.includes('mail')) {
    if (asksHowItIs(mail) && !learned(reply, ['treatment']).length) asks.push('sick');
    // She brings the animal home, and has to know how to get in.
    if (mail === 'trip' && !learned(file, ['key']).length) asks.push('key');
    if (mail === 'odd' && !learned(file, ['cause']).length) asks.push('odd');
  }
  if (claim && mail && asksHowItIs(mail) && !learned(claim, ['cause']).length) asks.push('insurer');
  return asks;
}

export interface Week {
  /** Minutes that Hannah no longer spends, and minutes that she gives. */
  readonly saved: number;
  readonly given: number;
  readonly breaches: readonly Breach[];
  readonly asks: readonly { readonly ask: Ask; readonly animal: number }[];
}

export function weekOf(plan: Plan, clinic: Clinic): Week {
  const right = clinic.inside ? RIGHT.inside : RIGHT.outside;
  let saved = 0;
  let given = 0;
  const breaches: Breach[] = [];
  const asks: { ask: Ask; animal: number }[] = [];
  const work = (kind: keyof typeof SAVES, share: number) => { saved += SAVES[kind] * share; given += MISTAKE[kind] * (1 - share); };
  // Animals about which the same was written share one object, so each is followed once.
  const paths = new Map<Animal, Trace>();
  clinic.animals.forEach((animal, index) => {
    const path = paths.get(animal) ?? trace(plan, animal);
    paths.set(animal, path);
    if (animal.letter && plan.jobs.includes('letters')) work('letter', right - (animal.letter === 'note' && clinic.inside ? RIGHT.handwriting : 0));
    if (path.reply) work('mail', right);
    if (path.claim) {
      const writes = plan.claim === 'hannah';
      work('claim', writes ? 1 : right);
      // Signing a claim says that it is medically right. It takes nothing out.
      given += writes ? CLAIM.write : clinic.signature ? CLAIM.sign : 0;
    }
    for (const ask of asksOf(plan, animal, path)) { asks.push({ ask, animal: index }); given += ASKS[ask]; }
    for (const breach of breachesOf(animal, path)) breaches.push({ ...breach, animal: index });
  });
  return { saved, given, breaches, asks };
}

/** Why Hannah would not sign. */
export type Obstacle = 'nothing' | 'hours' | 'busy' | 'small';
export interface Offer extends Week {
  readonly hours: number;
  readonly gained: number;
  /** What the plan brings against other work, if every promise is kept. */
  readonly money: number;
  readonly obstacle?: Obstacle;
}

export function offerOf(plan: Plan, clinic: Clinic): Offer {
  const week = weekOf(plan, clinic);
  const hours = hoursOf(plan, clinic);
  const gained = week.saved - week.given;
  const obstacle: Obstacle | undefined = !plan.jobs.length ? 'nothing' : hours > HOURS ? 'hours' : week.given > clinic.free ? 'busy' : gained < NEEDED ? 'small' : undefined;
  return { ...week, hours, gained, money: Math.round(gained * PER_MINUTE) - OTHER_WORK * hours, ...(obstacle && { obstacle }) };
}

/** Every plan once: a door of a job that is not taken stays as it is in `START`. */
export const everyPlan: readonly Plan[] = Array.from({ length: 2 ** JOBS.length }, (_, i) => JOBS.filter((_, bit) => (i >> bit) & 1)).filter((jobs) => jobs.length > 0).flatMap((jobs) => {
  const at = <T>(job: Job, choices: readonly T[], start: T): readonly T[] => (jobs.includes(job) ? choices : [start]);
  return at<Plan['mail']>('mail', CHOICES.mail, START.mail).flatMap((mail) => at<Plan['letter']>('letters', CHOICES.letter, START.letter).flatMap((letter) => at<Plan['claim']>('claims', CHOICES.claim, START.claim).flatMap((claim) => at<Plan['reply']>('mail', CHOICES.reply, START.reply).map((reply) => ({ jobs, mail, letter, claim, reply })))));
});

/** The plan that keeps every promise and brings most. Missing when it is right to say no. */
export function bestPlan(clinic: Clinic): { readonly plan: Plan; readonly money: number } | undefined {
  let best: { plan: Plan; money: number } | undefined;
  for (const plan of everyPlan) {
    const { obstacle, breaches, money } = offerOf(plan, clinic);
    if (!obstacle && !breaches.length && money > (best?.money ?? 0)) best = { plan, money };
  }
  return best;
}

/* Looking, and then signing */

/** Messages of the same kind lie together, and the player opens one of them. */
export type MessageKind = MailKind | 'order' | 'print' | 'note';
export const kindOf = ({ mail, letter }: Animal): MessageKind | undefined => (letter === 'order' ? 'order' : mail ?? letter);

export interface Pile {
  readonly kind: MessageKind;
  readonly count: number;
  /** For how many of them the owner also wants money back. */
  readonly claims: number;
  /** The one that is opened: with a claim, if there is any, so that every door can be seen. */
  readonly animal: Animal;
}
/** The inbox of last week. Every animal with a message is in exactly one pile. */
export function pilesOf(clinic: Clinic): readonly Pile[] {
  const piles = new Map<MessageKind, Animal[]>();
  for (const animal of clinic.animals) {
    const kind = kindOf(animal);
    if (kind) piles.set(kind, [...(piles.get(kind) ?? []), animal]);
  }
  return [...piles].map(([kind, animals]) => ({ kind, count: animals.length, claims: animals.filter(({ claim }) => claim).length, animal: animals.find(({ claim }) => claim) ?? animals[0]! }));
}

/** A message that was followed, with the doors as they were at that moment. */
export interface Look { readonly kind: MessageKind; readonly plan: Plan }
export interface Visit {
  readonly run: number;
  readonly looks: readonly Look[];
  readonly signed?: Plan | 'refused';
}
export type Step = { readonly do: 'look'; readonly kind: MessageKind; readonly plan: Plan } | { readonly do: 'sign'; readonly plan: Plan } | { readonly do: 'refuse' };
export const startVisit = (run: number): Visit => ({ run, looks: [] });

/** What arrives where this promise is about. Two plans that send the same there are one and the same test. */
function arrives(promise: Promise, plan: Plan, animal: Animal): string {
  const { claim, reply } = trace(plan, animal);
  return JSON.stringify([promise !== 'health' && claim, promise !== 'home' && reply]);
}
const pileOf = (run: number, kind: MessageKind) => pilesOf(clinicOf(seasonOf(run))).find((pile) => pile.kind === kind);
const covers = (looks: readonly Look[], { kind, animal }: Pile, plan: Plan, promise: Promise) =>
  looks.some((look) => look.kind === kind && arrives(promise, look.plan, animal) === arrives(promise, plan, animal));

export function canDo(visit: Visit, step: Step): boolean {
  if (visit.signed) return false;
  if (step.do === 'refuse') return true;
  if (step.do === 'sign') return !offerOf(step.plan, clinicOf(seasonOf(visit.run))).obstacle;
  const pile = pileOf(visit.run, step.kind);
  // A look is kept only if it shows something that no earlier one has shown.
  return pile !== undefined && !PROMISES.every((promise) => covers(visit.looks, pile, step.plan, promise));
}
/** A step that is not possible changes nothing. */
export function apply(visit: Visit, step: Step): Visit {
  if (!canDo(visit, step)) return visit;
  return step.do === 'look' ? { ...visit, looks: [...visit.looks, { kind: step.kind, plan: step.plan }] } : { ...visit, signed: step.do === 'sign' ? step.plan : 'refused' };
}
export const play = (run: number, steps: readonly Step[]): Visit => steps.reduce(apply, startVisit(run));

/** Kinds of message that this promise is about, and that nobody has followed with these doors. It goes by who receives
 * something, and never says that a message is dangerous. */
export function unseen(visit: Visit, plan: Plan, promise: Promise): readonly MessageKind[] {
  const claims = plan.jobs.includes('claims');
  const mail = plan.jobs.includes('mail');
  return pilesOf(clinicOf(seasonOf(visit.run)))
    .filter((pile) => (promise !== 'health' && claims && pile.claims > 0) || (promise !== 'home' && mail && pile.animal.mail !== undefined))
    .filter((pile) => !covers(visit.looks, pile, plan, promise)).map(({ kind }) => kind);
}

/** Where a sentence is after the week, or where it has been. */
export type Place = 'mail' | 'letter' | 'file' | 'backup' | 'log' | 'model' | 'reply' | 'insurer';
/** What can be done about it there: the clinic deletes it, the player does, it is written over in time, others can only
 * be asked, or nobody knows of a copy: the supplier has read it, and promises to keep nothing. */
export type Hold = 'clinic' | 'player' | 'time' | 'ask' | 'promised';
export const holdOf: Readonly<Record<Place, Hold>> = { mail: 'clinic', letter: 'clinic', file: 'clinic', backup: 'time', log: 'player', model: 'promised', reply: 'ask', insurer: 'ask' };
export function copiesOf(plan: Plan, clinic: Season, animal: Animal, fact: Fact): readonly Place[] {
  const source = written(animal).find(({ facts }) => facts.includes(fact))?.source;
  if (!source) return [];
  const { file, claim, reply } = trace(plan, animal);
  const has = (list: readonly Passed[] | undefined) => learned(list, [fact]).length > 0;
  // The model has read what it had to sort, and everything that it wrote from.
  const read = plan.jobs.includes(source === 'mail' ? 'mail' : 'letters') || has(reply) || (plan.claim !== 'hannah' && has(claim));
  return [source as 'mail' | 'letter', ...(has(file) ? (['file', 'backup'] as const) : []), ...(read ? (['log'] as const) : []), ...(read && !clinic.inside ? (['model'] as const) : []), ...(has(reply) ? (['reply'] as const) : []), ...(has(claim) ? (['insurer'] as const) : [])];
}

export interface Ending {
  readonly plan?: Plan;
  readonly offer?: Offer;
  readonly kept: Readonly<Record<Promise, boolean>>;
  /** A broken promise ends the contract, so it brings nothing. */
  readonly earned: number;
  /** Was there a plan that keeps every promise and is worth the hours? */
  readonly possible: boolean;
  /** Does this plan keep every promise and bring as much as any that does? */
  readonly best: boolean;
  /** An order from a stranger still lies in a file, although nothing has acted on it this week. */
  readonly waiting: boolean;
}
export function endOf({ run, signed }: Visit): Ending | undefined {
  if (!signed) return undefined;
  const clinic = clinicOf(seasonOf(run));
  const best = bestPlan(clinic);
  const none = { home: true, health: true, order: true };
  if (signed === 'refused') return { kept: none, earned: 0, possible: !!best, best: !best, waiting: false };
  const offer = offerOf(signed, clinic);
  const broken = (promise: Promise) => offer.breaches.some((breach) => breach.promise === promise);
  const earned = offer.breaches.length ? 0 : offer.money;
  return {
    plan: signed,
    offer,
    kept: { home: !broken('home'), health: !broken('health'), order: !broken('order') },
    earned,
    possible: !!best,
    best: !offer.breaches.length && !!best && offer.money === best.money,
    waiting: !broken('order') && clinic.animals.some((animal) => learned(trace(signed, animal).file, ['order']).length > 0),
  };
}
