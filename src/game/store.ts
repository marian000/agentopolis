import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { level2 } from '../levels/level-2';
import { level3 } from '../levels/level-3';
import { level4 } from '../levels/level-4';
import { level5 } from '../levels/level-5';
import { level6, type CategoryId } from '../levels/level-6';
import type { AgentSetup } from '../sim/agent';
import type { Treatments } from '../sim/context';
import type { EvalConfig } from '../sim/evals';
import type { LibrarySetup } from '../sim/retrieval';
import { contracts } from '../levels/contracts';
import type { ContractId } from '../levels/contracts/contract';
import { DAYS, type Day } from '../levels/frank-week';
import { creditsFor, isSafe as isSafeJob, type Season } from '../sim/contracts/contract';
import { BUGS, debugCredits, isRepaired, repair, type BugId } from '../sim/debug';
import type { StopId } from '../levels/road';
import { TOURS, type HintId, type TourId } from '../levels/help';
import type { Offer, Question, Director } from '../sim/deal';
import { QUESTIONS_ASKED, dealCredits, reply } from '../sim/deal';
import { bankAfter, bankLater, canRun, emptyPlan, type FirmPlan, type Month } from '../sim/firm';
import type { Guard } from '../sim/incident';
import type { Claim, Note } from '../levels/morning';
import { afterWeeks, type Build, type Person, type Pile, type Pledge, type Problem } from '../sim/morning';
import { apply, isOver, resultOf, type Move } from '../sim/weeks';
import { apply as applyPart, endOf as endOfPart, type Promise as PartPromise, type Step as PartStep } from '../sim/part';
import { apply as applyDoors, endOf as endOfDoors, play as playDoors, START as OPEN_DOORS, type Plan as DoorsPlan, type Step as DoorsStep } from '../sim/doors';
import { apply as applyRollout, NOTHING_LATER, play as playRollout, resultOf as resultOfRollout, type Late as RolloutDraft, type Step as RolloutStep } from '../sim/rollout';
import { apply as applyChange, endOf as endOfChange, play as playChange, type Step as ChangeStep } from '../sim/change';
import { apply as applyPhones, endOf as endOfPhones, play as playPhones, type Step as PhonesStep } from '../sim/phones';
import { idleLoss, type PaperId } from './phones';
import { apply as applyTwice, endOf as endOfTwice, play as playTwice, type Step as TwiceStep } from '../sim/twice';
import { apply as applyDecision, type Step as HolidayStep, type Trouble } from '../sim/holiday';
import { apply as applyStep, endOf, type Cause, type Step } from '../sim/yesterday';
import type { CityDesign } from './city-design';
import { nextHint, noHints, type HintWork } from './help';
import { holidayOf } from './holiday';
import { directorOf, isDealOver, partOf, type IncidentStep } from './live';
import { canSign, finished } from './morning';
import { jobOf } from './part';
import { creditsAfter, isSafe, snowMoney, type WeekPlan } from './week';
import { firmOf } from './weeks';
import { callOf } from './yesterday';

export const LEVELS = [1, 2, 3, 4, 5, 6] as const;
export type PlayableLevel = (typeof LEVELS)[number];

/** Level 6 has a story: ship a version, hear the new wish, ship again, then write the report. */
export type EvalStage = 'first-version' | 'new-wish' | 'report';

export interface EvalWork {
  readonly config: EvalConfig;
  readonly tests: readonly CategoryId[];
  /** Do the tests know about Frank's new wish? */
  readonly testsUpdated: boolean;
  readonly stage: EvalStage;
}

/** Enough to replay a run exactly: the same city and seed give the same events. */
export interface SavedRun {
  readonly design: CityDesign;
  readonly seed: number;
}

/** The three days at Frank's. */
export interface FrankWork {
  readonly plan: WeekPlan;
  /** Days that are over. Changing the plan of one opens it again. */
  readonly closed: readonly Day[];
  /** Rehearsals already watched, so watching them again is free. */
  readonly seen: readonly string[];
  /** New rehearsals used since the day was opened. */
  readonly tests: Readonly<Record<Day, number>>;
  /** Has the snow week been played with this plan? */
  readonly snow: boolean;
  /** The most credits ever, after the first week and after the snow. */
  readonly best: { readonly week: number | null; readonly snow: number | null };
}

/** One contract: the options picked, and how far this try has come. */
export interface ContractWork {
  readonly picked: readonly string[];
  readonly seen: readonly string[];
  readonly tests: number;
  /** The last season played with these options. */
  readonly played: Season | null;
  readonly best: Readonly<Record<Season, number | null>>;
}

/** The crisis at the hotel: every decision in order. The incidents are played again from them. */
export interface IncidentWork {
  /** Which call this is. The same number is always the same situation. */
  readonly run: number;
  readonly first: readonly IncidentStep[];
  /** What was prepared between the two nights, or null before that is decided. */
  readonly guards: readonly Guard[] | null;
  readonly second: readonly IncidentStep[];
  /** Calls played to the end. */
  readonly finished: number;
}

/** The meeting at Sky Travel. */
export interface DealWork {
  readonly run: number;
  readonly asked: readonly Question[];
  /** Every offer that was put on the table. */
  readonly offers: readonly Offer[];
  readonly agreed: Offer | null;
  readonly walked: boolean;
  readonly best: Readonly<Record<Director, number | null>>;
}

export interface FirmWork {
  readonly plan: FirmPlan;
  /** Months that are over. 4 means that the three months after were played too. */
  readonly closed: 0 | 1 | 2 | 3 | 4;
  readonly best: { readonly now: number | null; readonly later: number | null };
}

/** The broken programs at the vet clinic. */
export interface DebugWork {
  readonly bug: BugId;
  readonly fixes: readonly string[];
  /** Has the clinic worked a day with these repairs? */
  readonly live: boolean;
  /** Earlier days on which owners met a program that was still broken. */
  readonly badDays: Readonly<Record<BugId, number>>;
  readonly best: Readonly<Record<BugId, number | null>>;
}

/** A morning at Frank's: what was seen, promised and built. Everything else is computed from it. */
export interface MorningWork {
  /** Which morning this is. The next one has another problem. */
  readonly run: number;
  /** Followed until the end. */
  readonly watched: readonly Person[];
  readonly piles: Readonly<Partial<Record<string, Pile>>>;
  /** The repair or the car on which the two sheets disagreed. */
  readonly surprise: string | null;
  readonly claim: Claim | null;
  readonly proof: readonly Note[];
  readonly pledge: Pledge | null;
  readonly signed: boolean;
  readonly build: Build;
  /** Does the system stand on the desk? */
  readonly live: boolean;
  /** Mornings that went wrong since the visit. */
  readonly bad: number;
  readonly solved: readonly Problem[];
  readonly best: { readonly money: number | null; readonly hourly: number | null };
}

/** The first four weeks of the player's own firm: every decision in order. The weeks are played again from them. */
export interface WeeksWork {
  /** Which four weeks these are. The next ones have other problems. */
  readonly run: number;
  readonly moves: readonly Move[];
  /** The pile of every case that was sorted, at Frank's and at Nora's. */
  readonly piles: Readonly<Partial<Record<string, string>>>;
  /** Times played to the end. */
  readonly finished: number;
  readonly best: { readonly now: number | null; readonly later: number | null };
}

/** Week 5, when a client calls: every decision in order. */
export interface YesterdayWork {
  /** Which call this is. The next one has another reason. */
  readonly run: number;
  /** The four weeks with which the player came here. Null for the example firm. */
  readonly firm: Pick<WeeksWork, 'run' | 'moves'> | null;
  readonly steps: readonly Step[];
  readonly finished: number;
  /** Reasons that the player found and repaired, so the client stayed. */
  readonly solved: readonly Cause[];
}

/** Weeks 7 to 9, when the player goes on holiday: every decision in order. */
export interface HolidayWork {
  /** Which week away this is. The next one brings other trouble. */
  readonly run: number;
  /** The firm and the call with which the player came here. Null for the example. */
  readonly from: Pick<YesterdayWork, 'run' | 'firm' | 'steps'> | null;
  readonly steps: readonly HolidayStep[];
  readonly finished: number;
  /** Weeks away after which a friend of the client signed too. */
  readonly solved: readonly Trouble[];
}

/** The wrong part: every step at Nora's, in order. */
export interface PartWork {
  /** Which season this is. The next one brings other requests. */
  readonly run: number;
  readonly steps: readonly PartStep[];
  readonly finished: number;
  /** Promises after which Nora went on. */
  readonly kept: readonly PartPromise[];
}

/** Build it twice? The box, and the plan of every week. */
export interface TwiceWork {
  /** Which season this is. The next one has other suppliers and other changes. */
  readonly run: number;
  readonly steps: readonly TwiceStep[];
  readonly finished: number;
  /** The most money after six weeks. */
  readonly best: number | null;
}

/** Both phones ring. The jobs of the Friday, and what Monday was for. */
export interface PhonesWork {
  /** Which Friday this is. The next one has other facts. */
  readonly run: number;
  readonly steps: readonly PhonesStep[];
  readonly opened: readonly PaperId[];
  /** Papers that were open before the first decision. */
  readonly before: number | null;
  readonly finished: number;
  /** The most that work has saved, against doing nothing. */
  readonly best: number | null;
}

/** Someone else's change. What was checked, and what was signed. */
export interface ChangeWork {
  /** Which evening this is. */
  readonly run: number;
  readonly steps: readonly ChangeStep[];
  readonly finished: number;
  /** The most that an evening has brought. */
  readonly best: number | null;
}

/** Behind closed doors. The messages that were followed, each with the doors of that moment, and what was signed. */
export interface DoorsWork {
  /** Which clinic this is. */
  readonly run: number;
  readonly steps: readonly DoorsStep[];
  /** The jobs and doors as they stand now. */
  readonly plan: DoorsPlan;
  readonly finished: number;
  /** The most that a clinic has brought. A no brings nothing, also when it is right. */
  readonly best: number | null;
}

/** One quarter. The slips that were opened, the two plans and what was signed in June. */
export interface RolloutWork {
  /** Which quarter this is. */
  readonly run: number;
  readonly steps: readonly RolloutStep[];
  /** The plan as it stands now, for week 3 or for week 8. */
  readonly draft: RolloutDraft;
  readonly finished: number;
  /** The most that a quarter and the one after it have brought, against ordinary work. */
  readonly best: number | null;
}

/**
 * Opened with "?visit" in the address, as in the link on a CV. Every level is open and no mission is asked for.
 * A visit has its own save, so it never mixes with the player's real progress.
 */
const isVisit = new URLSearchParams(globalThis.location?.search).has('visit');

export interface Progress {
  readonly visiting: boolean;
  /** Questions already asked to the client. */
  readonly facts: readonly string[];
  /** Whole answers written in level 1, at temperature 0 and at a high one. */
  readonly coldAnswer: string | null;
  readonly hotAnswer: string | null;
  readonly cutOwnText: boolean;
  readonly design: CityDesign;
  readonly lastRun: SavedRun | null;
  readonly context: Treatments;
  readonly library: LibrarySetup;
  readonly agent: AgentSetup;
  readonly evals: EvalWork;
  readonly frank: FrankWork;
  /** Only the contracts the player has opened. */
  readonly contracts: Readonly<Partial<Record<ContractId, ContractWork>>>;
  readonly incident: IncidentWork;
  readonly deal: DealWork;
  readonly firm: FirmWork;
  readonly debug: DebugWork;
  readonly morning: MorningWork;
  readonly weeks: WeeksWork;
  readonly yesterday: YesterdayWork;
  readonly holiday: HolidayWork;
  readonly part: PartWork;
  readonly twice: TwiceWork;
  readonly phones: PhonesWork;
  readonly change: ChangeWork;
  readonly doors: DoorsWork;
  readonly rollout: RolloutWork;
  /** Stops on the road that the player has put off. They come back at the end. */
  readonly later: readonly StopId[];
  /** Finished before, and thrown away since to play it again: the morning at Frank's, and addresses of the clients with a save of their own. */
  readonly replayed: readonly string[];
  /** Tours that the player has finished or closed. They do not start by themselves again. */
  readonly toured: readonly TourId[];
  readonly hints: Readonly<Partial<Record<HintId, HintWork>>>;
  /** Levels 2 to 6. Level 1 is passed by its two answers. */
  readonly passed: readonly PlayableLevel[];
  /** Levels whose curiosity star is earned, from 3 up. */
  readonly curious: readonly PlayableLevel[];
  /** Repo links for the real missions. */
  readonly missions: Readonly<Record<PlayableLevel, string>>;
}

export const emptyCity: CityDesign = { buildings: level2.fixed, roads: [] };

export const newGame: Progress = {
  visiting: isVisit,
  facts: [],
  coldAnswer: null,
  hotAnswer: null,
  cutOwnText: false,
  design: emptyCity,
  lastRun: null,
  context: level3.start,
  library: level4.start,
  agent: level5.start,
  evals: { config: level6.start, tests: level6.startTests, testsUpdated: false, stage: 'first-version' },
  frank: {
    plan: { rules: [], fix: null, test: 'new', tools: [] },
    closed: [],
    seen: ['emily:'],
    tests: { 1: 0, 2: 0, 3: 0 },
    snow: false,
    best: { week: null, snow: null },
  },
  contracts: {},
  incident: { run: 0, first: [], guards: null, second: [], finished: 0 },
  deal: { run: 0, asked: [], offers: [], agreed: null, walked: false, best: { storm: null, board: null } },
  firm: { plan: emptyPlan, closed: 0, best: { now: null, later: null } },
  debug: { bug: BUGS[0], fixes: [], live: false, badDays: { pages: 0, date: 0, quiet: 0 }, best: { pages: null, date: null, quiet: null } },
  morning: {
    run: 0, watched: [], piles: {}, surprise: null, claim: null, proof: [], pledge: null, signed: false,
    build: { reader: null, unsure: null, safety: null }, live: false, bad: 0, solved: [], best: { money: null, hourly: null },
  },
  weeks: { run: 0, moves: [], piles: {}, finished: 0, best: { now: null, later: null } },
  yesterday: { run: 0, firm: null, steps: [], finished: 0, solved: [] },
  holiday: { run: 0, from: null, steps: [], finished: 0, solved: [] },
  part: { run: 0, steps: [], finished: 0, kept: [] },
  twice: { run: 0, steps: [], finished: 0, best: null },
  phones: { run: 0, steps: [], opened: [], before: null, finished: 0, best: null },
  change: { run: 0, steps: [], finished: 0, best: null },
  doors: { run: 0, steps: [], plan: OPEN_DOORS, finished: 0, best: null },
  rollout: { run: 0, steps: [], draft: NOTHING_LATER, finished: 0, best: null },
  later: [],
  replayed: [],
  toured: [],
  hints: {},
  passed: [],
  curious: [],
  missions: { 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' },
};

/**
 * Version 1 had only two levels, version 2 did not have the days at Frank's, version 3 had no contracts,
 * version 4 had no crisis, no deal and no firm, version 5 had no broken programs, version 6 had no help,
 * version 7 had no morning at Frank's, version 8 had no first four weeks, version 9 had no call in week 5,
 * version 10 had no holiday, version 11 had no wrong part, version 12 had no road,
 * version 13 had no second client for the same reader, version 14 had no Friday with two phones,
 * version 15 had no evening with five changes,
 * version 16 had no clinic with closed doors, version 17 had no quarter with many shops.
 */
export function migrateGame(saved: unknown, version: number): Progress {
  const { morning, weeks, yesterday, holiday, part, twice, phones, change, doors, rollout, later } = newGame;
  if (version >= 18) return saved as Progress;
  if (version === 17) return { ...(saved as Progress), rollout };
  if (version === 16) return { ...(saved as Progress), doors, rollout };
  if (version === 15) return { ...(saved as Progress), change, doors, rollout };
  if (version === 14) return { ...(saved as Progress), phones, change, doors, rollout };
  if (version === 13) return { ...(saved as Progress), twice, phones, change, doors, rollout };
  if (version === 12) return { ...(saved as Progress), twice, phones, change, doors, rollout, later };
  if (version === 11) return { ...(saved as Progress), part, twice, phones, change, doors, rollout, later };
  if (version === 10) return { ...(saved as Progress), holiday, part, twice, phones, change, doors, rollout, later };
  if (version === 9) return { ...(saved as Progress), yesterday, holiday, part, twice, phones, change, doors, rollout, later };
  if (version === 8) return { ...(saved as Progress), weeks, yesterday, holiday, part, twice, phones, change, doors, rollout, later };
  if (version === 7) return { ...(saved as Progress), morning, weeks, yesterday, holiday, part, twice, phones, change, doors, rollout, later };
  const game = { ...migrateToSix(saved, version), morning, weeks, yesterday, holiday, part, twice, phones, change, doors, rollout, later };
  // Nobody needs a tour of a screen they have already used.
  const known: Readonly<Record<TourId, boolean>> = {
    llm: game.coldAnswer !== null && game.hotAnswer !== null,
    router: game.passed.includes(2),
    context: game.passed.includes(3),
    library: game.passed.includes(4),
    agent: game.passed.includes(5),
    evals: game.passed.includes(6),
    contract: Object.keys(game.contracts).length > 0,
    debug: Object.values(game.debug.best).some((best) => best !== null),
    morning: false,
    weeks: false,
    yesterday: false,
    holiday: false,
    part: false,
    twice: false,
    phones: false,
    change: false,
    doors: false,
    rollout: false,
    district: false,
  };
  return { ...game, toured: TOURS.filter((id) => known[id]), hints: {} };
}

function migrateToSix(saved: unknown, version: number): Progress {
  if (version === 6) return saved as Progress;
  const { incident, deal, firm, debug } = newGame;
  if (version === 5) return { ...(saved as Progress), debug };
  if (version === 4) return { ...(saved as Progress), incident, deal, firm, debug };
  if (version === 3) return { ...(saved as Progress), contracts: {}, incident, deal, firm, debug };
  if (version === 2) return { ...(saved as Progress), frank: newGame.frank, contracts: {}, incident, deal, firm, debug };
  const { passedLevel2, missions, ...rest } = saved as Partial<Progress> & { passedLevel2?: boolean };
  return {
    ...newGame,
    ...rest,
    passed: passedLevel2 ? [2] : [],
    missions: { ...newGame.missions, ...missions },
  };
}

/** Saved in this browser only. */
export const useGame = create<Progress>()(
  persist(() => newGame, { name: isVisit ? 'agentopolis-visit' : 'agentopolis', version: 18, migrate: migrateGame }),
);

export const updateGame = (change: Partial<Progress>) => useGame.setState(change);

const withLevel = (levels: readonly PlayableLevel[], level: PlayableLevel) =>
  levels.includes(level) ? levels : [...levels, level];

export const passLevel = (level: PlayableLevel) =>
  useGame.setState(({ passed }) => ({ passed: withLevel(passed, level) }));

export const earnCuriosity = (level: PlayableLevel) =>
  useGame.setState(({ curious }) => ({ curious: withLevel(curious, level) }));

export const finishTour = (id: TourId) =>
  useGame.setState(({ toured }) => (toured.includes(id) ? {} : { toured: [...toured, id] }));

export const askHint = (id: HintId, picked: readonly string[]) =>
  useGame.setState(({ hints }) => ({ hints: { ...hints, [id]: nextHint(id, hints[id] ?? noHints, picked) } }));

/** A puzzle that starts again after it was solved starts without hints. */
export const forgetHints = (...ids: readonly HintId[]) =>
  useGame.setState(({ hints }) => ({ hints: { ...hints, ...Object.fromEntries(ids.map((id) => [id, noHints])) } }));

const updateFrank = (change: (frank: FrankWork) => Partial<FrankWork>) =>
  useGame.setState(({ frank }) => ({ frank: { ...frank, ...change(frank) } }));

/** Changes the plan and opens the day again. */
export const planDay = (day: Day, change: Partial<WeekPlan>) =>
  updateFrank(({ plan, closed }) => ({
    plan: { ...plan, ...change },
    closed: closed.filter((one) => one !== day),
    snow: false,
  }));

/** Opens a day again, with new rehearsals. */
export const reopenDay = (day: Day) =>
  updateFrank(({ closed, tests }) => ({
    closed: closed.filter((one) => one !== day),
    tests: { ...tests, [day]: 0 },
    snow: false,
  }));

/** Remembers a rehearsal. An old one costs nothing. */
export const watchRehearsal = (day: Day, key: string) =>
  updateFrank(({ seen, tests }) =>
    seen.includes(key) ? {} : { seen: [...seen, key], tests: { ...tests, [day]: tests[day] + 1 } },
  );

const higher = (old: number | null, now: number) => (old === null ? now : Math.max(old, now));

/** Ends a day. A day that hurt somebody stays open. */
export const closeDay = (day: Day) =>
  updateFrank(({ plan, closed, best }) => {
    if (!isSafe(plan, day)) return {};
    const now = DAYS.filter((one) => one === day || closed.includes(one));
    const isWeekOver = now.length === DAYS.length;
    return { closed: now, best: isWeekOver ? { ...best, week: higher(best.week, creditsAfter(plan, DAYS)) } : best };
  });

export const playSnow = () =>
  updateFrank(({ plan, best }) => ({
    snow: true,
    best: { ...best, snow: higher(best.snow, creditsAfter(plan, DAYS) + snowMoney(plan)) },
  }));

/** Keeps the records, forgets the decisions. */
export const restartWeek = () => updateFrank(({ best }) => ({ ...newGame.frank, best }));

/** The case that shows the problem is free. */
export const newContract = (id: ContractId): ContractWork => ({
  picked: [],
  seen: [`${contracts[id].opening}:`],
  tests: 0,
  played: null,
  best: { now: null, later: null },
});

export const contractWork = (game: Progress, id: ContractId) => game.contracts[id] ?? newContract(id);

const updateContract = (id: ContractId, change: (work: ContractWork) => Partial<ContractWork>) =>
  useGame.setState((game) => {
    const work = contractWork(game, id);
    return { contracts: { ...game.contracts, [id]: { ...work, ...change(work) } } };
  });

export const pickOptions = (id: ContractId, picked: readonly string[]) => updateContract(id, () => ({ picked, played: null }));

export const reopenContract = (id: ContractId) => {
  // A plan that was stopped was never played, so its hints stay.
  if (contractWork(useGame.getState(), id).played) forgetHints(id);
  updateContract(id, () => ({ played: null, tests: 0 }));
};

/** Remembers a rehearsal. An old one costs nothing. */
export const watchCase = (id: ContractId, key: string) =>
  updateContract(id, ({ seen, tests }) => (seen.includes(key) ? {} : { seen: [...seen, key], tests: tests + 1 }));

/** Ends a season. A plan that hurts somebody now does not get to the next one. */
export const closeSeason = (id: ContractId, season: Season) =>
  updateContract(id, ({ picked, best }) => {
    if (!isSafeJob(contracts[id], picked)) return {};
    return { played: season, best: { ...best, [season]: higher(best[season], creditsFor(contracts[id], picked)[season]) } };
  });

/** One more decision in the crisis. */
export const decide = (step: IncidentStep) =>
  useGame.setState(({ incident }) => {
    const part = partOf(incident);
    if (part !== 'first' && part !== 'second') return {};
    const next = { ...incident, [part]: [...incident[part], step] };
    return { incident: { ...next, finished: incident.finished + (partOf(next) === 'done' ? 1 : 0) } };
  });

/** Ends the first night. A second night that never rings is over at once. */
export const prepare = (guards: readonly Guard[]) =>
  useGame.setState(({ incident }) => {
    if (partOf(incident) !== 'between') return {};
    const next = { ...incident, guards };
    return { incident: { ...next, finished: incident.finished + (partOf(next) === 'done' ? 1 : 0) } };
  });

export const callAgain = (same: boolean) =>
  useGame.setState(({ incident }) => ({ incident: { ...newGame.incident, run: incident.run + (same ? 0 : 1), finished: incident.finished } }));

export const ask = (question: Question) =>
  useGame.setState(({ deal }) => (deal.asked.includes(question) || deal.asked.length >= QUESTIONS_ASKED ? {} : { deal: { ...deal, asked: [...deal.asked, question] } }));

const agree = (deal: DealWork, offer: Offer): DealWork => {
  const director = directorOf(deal.run);
  return { ...deal, agreed: offer, best: { ...deal.best, [director]: higher(deal.best[director], dealCredits(offer)) } };
};

/** Puts an offer on the table. A yes ends the meeting. */
export const propose = (offer: Offer) =>
  useGame.setState(({ deal }) => {
    if (isDealOver(deal)) return {};
    const next = { ...deal, offers: [...deal.offers, offer] };
    return { deal: reply(directorOf(deal.run), offer).yes ? agree(next, offer) : next };
  });

/** Says yes to what the client asked for instead. */
export const acceptCounter = () =>
  useGame.setState(({ deal }) => {
    const last = deal.offers.at(-1);
    const answer = last && !deal.agreed && !deal.walked && reply(directorOf(deal.run), last);
    return answer && !answer.yes && answer.counter ? { deal: agree(deal, answer.counter) } : {};
  });

export const walkAway = () => useGame.setState(({ deal }) => (isDealOver(deal) && deal.agreed ? {} : { deal: { ...deal, walked: true } }));

export const meetAgain = (same: boolean) =>
  useGame.setState(({ deal }) => ({ deal: { ...newGame.deal, run: deal.run + (same ? 0 : 1), best: deal.best } }));

export const planFirm = (plan: FirmPlan) => useGame.setState(({ firm }) => ({ firm: { ...firm, plan } }));

/** Ends a month, if the team was paid. */
export const closeMonth = (month: Month) =>
  useGame.setState(({ firm }) => {
    const { plan, closed, best } = firm;
    if (closed !== month - 1 || !canRun(plan, month) || bankAfter(plan, month) < 0) return {};
    return { firm: { plan, closed: month, best: month === 3 ? { ...best, now: higher(best.now, bankAfter(plan, 3)) } : best } };
  });

export const playLater = () =>
  useGame.setState(({ firm }) =>
    firm.closed < 3 ? {} : { firm: { ...firm, closed: 4, best: { ...firm.best, later: higher(firm.best.later, bankLater(firm.plan)) } } },
  );

export const restartFirm = () => useGame.setState(({ firm }) => ({ firm: { ...newGame.firm, best: firm.best } }));

const updateDebug = (change: (debug: DebugWork) => Partial<DebugWork>) => useGame.setState(({ debug }) => ({ debug: { ...debug, ...change(debug) } }));

export const chooseRepair = (fix: string) => updateDebug(({ bug, fixes, live }) => (live ? {} : { fixes: repair(bug, fixes, fix) }));

/** The clinic works a day with the program as it is now. */
export const openClinic = () =>
  updateDebug(({ bug, fixes, live, badDays, best }) => {
    if (live) return {};
    return { live: true, best: isRepaired(bug, fixes) ? { ...best, [bug]: higher(best[bug], debugCredits(bug, fixes, badDays[bug])) } : best };
  });

/** A day that went wrong stays on the bill until the program is repaired, also when the player looks at another one. */
const closeDebugDay = ({ bug, fixes, live, badDays }: DebugWork) => ({
  live: false,
  badDays: live ? { ...badDays, [bug]: isRepaired(bug, fixes) ? 0 : badDays[bug] + 1 } : badDays,
});

export const backToCode = () => updateDebug(closeDebugDay);

export const openBug = (bug: BugId) => {
  const { bug: last, fixes, live } = useGame.getState().debug;
  if (live && isRepaired(last, fixes)) forgetHints(last);
  updateDebug((debug) => ({ ...closeDebugDay(debug), bug, fixes: [] }));
};

const updateMorning = (change: (morning: MorningWork) => Partial<MorningWork>) => useGame.setState(({ morning }) => ({ morning: { ...morning, ...change(morning) } }));

export const watchedPerson = (person: Person) => updateMorning(({ watched }) => (watched.includes(person) ? {} : { watched: [...watched, person] }));

export const sortQuestion = (id: string, pile: Pile) => updateMorning(({ piles }) => ({ piles: { ...piles, [id]: pile } }));

export const noteSurprise = (item: string) => updateMorning(() => ({ surprise: item }));

/** What the player tells Frank. After the handshake it stands. */
export const tellFrank = (change: Partial<Pick<MorningWork, 'claim' | 'proof' | 'pledge'>>) => updateMorning(({ signed }) => (signed ? {} : change));

export const shakeHands = () => updateMorning((morning) => (canSign(morning) ? { signed: true } : {}));

export const chooseBuild = (change: Partial<Build>) => updateMorning(({ signed, live, build }) => (signed && !live ? { build: { ...build, ...change } } : {}));

/** The next morning at Frank's, with the system on the desk. */
export const goLive = () =>
  updateMorning((morning) => {
    if (!morning.signed || morning.live) return {};
    const end = finished({ ...morning, live: true });
    if (!end) return {};
    if (!end.proof.kept) return { live: true };
    const { money, hourly } = afterWeeks(end.build, end.proof);
    const { solved, best } = morning;
    return {
      live: true,
      solved: solved.includes(end.problem) ? solved : [...solved, end.problem],
      best: { money: higher(best.money, money), hourly: higher(best.hourly, hourly) },
    };
  });

/** Back to work after a morning that went wrong. `promise`: also back to Frank, with a promise that can be kept. */
export const tryAgain = (promise: boolean) =>
  updateMorning((morning) => {
    const end = finished(morning);
    if (!end || end.proof.kept) return {};
    return { live: false, bad: morning.bad + 1, ...(promise ? { signed: false, pledge: null } : {}) };
  });

/** The same morning from the start, or the next one with another problem. */
export const anotherMorning = (same: boolean) => {
  const end = finished(useGame.getState().morning);
  if (!same || end?.proof.kept) forgetHints('morning');
  useGame.setState(({ morning: { live, bad }, replayed }) => ((live || bad > 0) && !replayed.includes('morning') ? { replayed: [...replayed, 'morning'] } : {}));
  updateMorning(({ run, solved, best }) => ({ ...newGame.morning, run: run + (same ? 0 : 1), solved, best }));
};

/** One more decision in the first four weeks. The last Friday writes down the records. */
export const decideWeek = (move: Move) =>
  useGame.setState(({ weeks }) => {
    const next = apply(firmOf(weeks), move);
    if (!next) return {};
    const { now, later } = weeks.best;
    const end = isOver(next) ? resultOf(next) : null;
    return { weeks: { ...weeks, moves: [...weeks.moves, move], ...(end ? { finished: weeks.finished + 1, best: { now: higher(now, end.now), later: higher(later, end.later) } } : {}) } };
  });

export const sortCase = (id: string, pile: string) => useGame.setState(({ weeks }) => ({ weeks: { ...weeks, piles: { ...weeks.piles, [id]: pile } } }));

/** The same four weeks from the start, or the next ones with other problems. */
export const newWeeks = (same: boolean) => {
  if (!same) forgetHints('weeks');
  useGame.setState(({ weeks: { run, finished, best } }) => ({ weeks: { ...newGame.weeks, run: run + (same ? 0 : 1), finished, best } }));
};

/** Takes the call with the firm that the player has now. A call that has already started with it goes on. */
export const answerPhone = () =>
  useGame.setState(({ weeks, yesterday }) => {
    if (!isOver(firmOf(weeks))) return {};
    const firm = { run: weeks.run, moves: weeks.moves };
    return JSON.stringify(yesterday.firm) === JSON.stringify(firm) ? {} : { yesterday: { ...yesterday, firm, steps: [] } };
  });

/** One more decision in week 5. */
export const decideCall = (step: Step) =>
  useGame.setState(({ yesterday }) => {
    const { firm, call } = callOf(yesterday);
    const next = applyStep(call, step);
    if (!next) return {};
    const { finished, solved } = yesterday;
    const isSolved = next.end !== null && endOf(next, firm).stays && !solved.includes(next.cause);
    return {
      yesterday: {
        ...yesterday, steps: [...yesterday.steps, step],
        finished: finished + (next.end ? 1 : 0), solved: isSolved ? [...solved, next.cause] : solved,
      },
    };
  });

/** The same call from the start, or the next one with another reason. */
export const nextCall = (same: boolean) => {
  if (!same) forgetHints('yesterday');
  useGame.setState(({ yesterday }) => ({ yesterday: { ...yesterday, run: yesterday.run + (same ? 0 : 1), steps: [] } }));
};

/** Takes the firm on holiday as it stands after the call. The same bags stay packed. */
export const packBags = () =>
  useGame.setState(({ yesterday: { run, firm, steps }, holiday }) => {
    const from = { run, firm, steps };
    return JSON.stringify(holiday.from) === JSON.stringify(from) ? {} : { holiday: { ...holiday, from, steps: [] } };
  });

/** One decision about the holiday. Nothing changes if it is not possible. */
export const decideHoliday = (step: HolidayStep) =>
  useGame.setState(({ holiday }) => {
    const { holiday: before } = holidayOf(holiday);
    if (!applyDecision(before, step)) return {};
    const steps = [...holiday.steps, step];
    const { result } = holidayOf({ ...holiday, steps });
    const { trouble } = before;
    const { finished, solved } = holiday;
    return { holiday: { ...holiday, steps, finished: finished + (result ? 1 : 0), solved: result?.friend && !solved.includes(trouble) ? [...solved, trouble] : solved } };
  });

/** The same week away once more, or the next one. */
export const nextHoliday = (same: boolean) => {
  if (!same) forgetHints('holiday');
  useGame.setState(({ holiday }) => ({ holiday: { ...holiday, run: holiday.run + (same ? 0 : 1), steps: [] } }));
};

/** One step at Nora's. Nothing changes if it is not possible. */
export const decidePart = (step: PartStep) =>
  useGame.setState(({ part }) => {
    const job = applyPart(jobOf(part), step);
    if (!job) return {};
    const result = endOfPart(job);
    const { promise } = job;
    const { finished, kept } = part;
    return { part: { ...part, steps: [...part.steps, step], finished: finished + (result ? 1 : 0), kept: result?.renews && promise && !kept.includes(promise) ? [...kept, promise] : kept } };
  });

/** The same season once more, or the next one. */
export const nextPart = (same: boolean) => {
  if (!same) forgetHints('part');
  useGame.setState(({ part }) => ({ part: { ...part, run: part.run + (same ? 0 : 1), steps: [] } }));
};

/** One step with the shared reader. Nothing changes if it is not possible. */
export const decideTwice = (step: TwiceStep) =>
  useGame.setState(({ twice }) => {
    const job = applyTwice(playTwice(twice.run, twice.steps), step);
    if (!job) return {};
    const result = endOfTwice(job);
    const { finished, best } = twice;
    return { twice: { ...twice, steps: [...twice.steps, step], finished: finished + (result ? 1 : 0), best: result ? Math.max(best ?? result.total, result.total) : best } };
  });

/** The same season once more, or the next one. */
export const nextTwice = (same: boolean) => {
  if (!same) forgetHints('twice');
  useGame.setState(({ twice }) => ({ twice: { ...twice, run: twice.run + (same ? 0 : 1), steps: [] } }));
};

/** Opening a paper costs no time. */
export const openPaper = (id: PaperId) =>
  useGame.setState(({ phones }) => (phones.opened.includes(id) ? {} : { phones: { ...phones, opened: [...phones.opened, id] } }));

/** One job, half an hour of watching, or the plan for Monday. Nothing changes if it is not possible. */
export const decidePhones = (step: PhonesStep) =>
  useGame.setState(({ phones }) => {
    const next = applyPhones(playPhones(phones.run, phones.steps), step);
    if (!next) return {};
    const result = endOfPhones(next);
    const { finished, best, opened } = phones;
    const saved = result && idleLoss(next.facts) - result.lost;
    return {
      phones: {
        ...phones, steps: [...phones.steps, step], before: phones.before ?? opened.length,
        finished: finished + (result ? 1 : 0), best: saved === undefined ? best : Math.max(best ?? saved, saved),
      },
    };
  });

/** The same Friday once more, or the next one. */
export const nextPhones = (same: boolean) => {
  if (!same) forgetHints('phones');
  useGame.setState(({ phones }) => ({ phones: { ...phones, run: phones.run + (same ? 0 : 1), steps: [], opened: [], before: null } }));
};

/** Every check takes a half hour, and the signature ends the evening. */
export const decideChange = (step: ChangeStep) =>
  useGame.setState(({ change }) => {
    const before = playChange(change.run, change.steps);
    const next = applyChange(before, step);
    if (next === before) return {};
    const end = endOfChange(next);
    const { finished, best } = change;
    return { change: { ...change, steps: [...change.steps, step], finished: finished + (end ? 1 : 0), best: end ? Math.max(best ?? end.earned, end.earned) : best } };
  });

/** The same evening once more, or another one. */
export const nextChange = (same: boolean) => {
  if (!same) forgetHints('change');
  useGame.setState(({ change }) => ({ change: { ...change, run: change.run + (same ? 0 : 1), steps: [] } }));
};

export const setDoors = (plan: DoorsPlan) => useGame.setState(({ doors }) => ({ doors: { ...doors, plan } }));

/** Following a message is free. The signature or the no ends the visit. */
export const decideDoors = (step: DoorsStep) =>
  useGame.setState(({ doors }) => {
    const before = playDoors(doors.run, doors.steps);
    const next = applyDoors(before, step);
    if (next === before) return {};
    const end = next.signed && endOfDoors(next);
    const { finished, best } = doors;
    return { doors: { ...doors, steps: [...doors.steps, step], finished: finished + (end ? 1 : 0), best: end ? Math.max(best ?? end.earned, end.earned) : best } };
  });

/** The same clinic once more, or another one. */
export const nextDoors = (same: boolean) => {
  if (!same) forgetHints('doors');
  useGame.setState(({ doors }) => ({ doors: { ...doors, run: doors.run + (same ? 0 : 1), steps: [], plan: same ? doors.plan : OPEN_DOORS } }));
};

export const setRollout = (draft: RolloutDraft) => useGame.setState(({ rollout }) => ({ rollout: { ...rollout, draft } }));

/** Each of the two plans is saved before its weeks pass. The signature in June ends the quarter. */
export const decideRollout = (step: RolloutStep) =>
  useGame.setState(({ rollout }) => {
    const before = playRollout(rollout.run, rollout.steps);
    const next = applyRollout(before, step);
    if (next === before) return {};
    const { finished, best } = rollout;
    const worth = next.signed && Math.round(resultOfRollout(next)!.worth);
    return {
      rollout: {
        ...rollout, steps: [...rollout.steps, step], draft: step.do === 'early' ? NOTHING_LATER : rollout.draft,
        finished: finished + (worth === undefined ? 0 : 1), best: worth === undefined ? best : Math.max(best ?? worth, worth),
      },
    };
  });

/** The same quarter once more, or another one. */
export const nextRollout = (same: boolean) => {
  if (!same) forgetHints('rollout');
  useGame.setState(({ rollout }) => ({ rollout: { ...rollout, run: rollout.run + (same ? 0 : 1), steps: [], draft: NOTHING_LATER } }));
};
