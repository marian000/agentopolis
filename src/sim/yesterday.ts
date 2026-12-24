import { afterCall, careOf, isRunning, resultOf, SHOPS, WEEKS, weeklyOf, works, type Firm, type Result, type Shop } from './weeks';

/**
 * Week 5: a client calls. The system does everything that was promised, and it does not help any more, because
 * something else changed. There are three possible reasons and they all look the same from outside: twelve requests came
 * in yesterday, and only four were quick. The player pays with hours to find the reason, reads what the agents changed,
 * writes down a rule and tries the repair on new requests. Every number on the screen is counted from the requests.
 */

/** `screen`: people work somewhere else now. `merge`: one key means two things now. `checks`: somebody checks every answer. */
export const CAUSES = ['screen', 'merge', 'checks'] as const;
export type Cause = (typeof CAUSES)[number];

export interface Request {
  /** Did somebody say which supplier, or which hall? */
  readonly named: boolean;
  /** Did it come in at the old place? */
  readonly old: boolean;
  /** Is the same key used twice since the merge? */
  readonly twin: boolean;
  /** In dollars at Nora's. At Frank's everything costs five times as much. */
  readonly price: number;
  /** No system can find this one. */
  readonly missing: boolean;
}

const request = (marks: string, price: number): Request =>
  ({ named: !marks.includes('?'), old: marks.includes('o'), twin: marks.includes('t'), missing: marks.includes('x'), price });

/** `o`: at the old place, `t`: twin, `?`: not named, `x`: missing. */
export const yesterday: readonly Request[] = [
  request('o', 12), request('t', 34), request('ot', 28), request('?t', 140), request('', 14), request('t', 46),
  request('ot', 62), request('', 9), request('?t', 55), request('t', 31), request('o', 75), request('t', 16),
];
/** New requests for each pilot. Nobody has seen them before. */
export const pilotDays: readonly (readonly Request[])[] = [
  [
    request('o', 19), request('?t', 44), request('t', 38), request('ot', 52), request('', 15), request('ot', 27),
    request('?t', 33), request('x', 22), request('o', 8), request('t', 41), request('', 11), request('t', 58),
  ],
  [
    request('t', 90), request('o', 17), request('?t', 49), request('', 6), request('ot', 36), request('?t', 25),
    request('t', 29), request('', 10), request('ot', 43), request('?t', 21), request('o', 13), request('t', 64),
  ],
];

/** Minutes. By hand it takes as long as before the system. */
export const BY_HAND = 6;
/** Sending a wrong part back, or a customer who came for nothing. */
export const WRONG = 20;
export const ASK = 2;
export const QUICK = 1;

/** Orders and repairs above this price are checked by a person, since the new rule. */
export const checkFrom: Readonly<Record<Shop, number>> = { nora: 20, frank: 100 };
const priceUnit: Readonly<Record<Shop, number>> = { nora: 1, frank: 5 };
export const priceAt = (shop: Shop, { price }: Request) => price * priceUnit[shop];
/** The limit that the agent writes instead. Nothing ever costs so much. */
export const agentLimit: Readonly<Record<Shop, number>> = { nora: 500, frank: 2000 };

export const FIXES = ['move', 'match', 'check', 'model'] as const;
export type Fix = (typeof FIXES)[number];
export const fixHours: Readonly<Record<Fix, number>> = { move: 4, match: 5, check: 3, model: 6 };
/** Which line of the agent's change is wrong. The other two changes are clean. */
export const flaws: Readonly<Record<Fix, number | null>> = { move: null, match: 1, check: 1, model: null };
/** `draft`: as the agent wrote it. `sent`: after the wrong line was sent back. */
export type Version = 'draft' | 'sent';
export type Fixes = Readonly<Partial<Record<Fix, Version>>>;

export type Outcome = 'quick' | 'asked' | 'hand' | 'checked' | 'wrong' | 'missing';
const minutes: Readonly<Record<Outcome, number>> = { quick: QUICK, asked: ASK, hand: BY_HAND, checked: QUICK + BY_HAND, wrong: QUICK + WRONG, missing: QUICK + BY_HAND };

/** One request, on a day with this reason and with these repairs. */
export function handle(one: Request, cause: Cause | 'none' | 'off', fixes: Fixes): Outcome {
  if (cause === 'off' || (cause === 'screen' && !fixes.move && !one.old)) return 'hand';
  if (one.missing) return 'missing';
  if (cause === 'checks' && !fixes.check && one.price > checkFrom.nora) return 'checked';
  const isMixed = cause === 'merge' && !fixes.match;
  const isSilent = fixes.match === 'draft' || fixes.check === 'draft';
  if (one.named ? one.twin && isMixed : isMixed || isSilent) return 'wrong';
  return one.named ? 'quick' : 'asked';
}

export interface Count {
  readonly outcomes: readonly Outcome[];
  /** Requests that went through the system at all. */
  readonly used: number;
  readonly quick: number;
  readonly wrong: number;
  /** Minutes that people spend on checking and answering back. */
  readonly checking: number;
  /** Minutes in one day, next to doing everything by hand. */
  readonly saved: number;
}
export function count(requests: readonly Request[], cause: Cause | 'none' | 'off', fixes: Fixes): Count {
  const outcomes = requests.map((one) => handle(one, cause, fixes));
  const how = (...some: readonly Outcome[]) => outcomes.filter((one) => some.includes(one)).length;
  return {
    outcomes,
    used: outcomes.length - how('hand'),
    quick: how('quick', 'asked'),
    wrong: how('wrong'),
    checking: how('checked') * BY_HAND + how('asked') * ASK,
    saved: outcomes.length * BY_HAND - outcomes.reduce((sum, one) => sum + minutes[one], 0),
  };
}

/** What has to be true before the system may start again. */
export interface Rule {
  readonly quick: number;
  readonly wrong: number;
  readonly checking: number;
}
export const RULE_CHOICES = { quick: [4, 8, 12], wrong: [0, 2, 4], checking: [0, 20, 60] } as const satisfies Record<keyof Rule, readonly number[]>;
export const RULES = Object.keys(RULE_CHOICES) as (keyof Rule)[];
export const keeps = (found: Count, rule: Rule, part: keyof Rule) => (part === 'quick' ? found.quick >= rule.quick : found[part] <= rule[part]);
export const allows = (found: Count, rule: Rule) => RULES.every((part) => keeps(found, rule, part));

/** The owner keeps a system that saves at least this much every day. */
export const STAYS_FROM = 30;

/* The week. It is always played again from the steps. */

export const LOOKS = ['watch', 'compare', 'test'] as const;
export type Look = (typeof LOOKS)[number];
export const lookHours: Readonly<Record<Look, number>> = { watch: 2, compare: 1, test: 1 };
export const SEND_HOURS = 1;
export const PILOT_HOURS = 2;
/** The hours until Thursday evening, before the care for all clients. */
export const UNTIL_THURSDAY = 15;
/** What wrong answers cost after the start. */
export const WRONG_COST = 50;
/** An owner who heard the truth sends a friend. */
export const FRIEND_PAY = 40;
/** A client that leaves still pays for this week and the next one. */
export const LAST_WEEK = 6;

export interface Call {
  readonly shop: Shop;
  readonly cause: Cause;
  /** Hours that the player has for this, and those that are left. */
  readonly all: number;
  readonly hours: number;
  readonly looks: readonly Look[];
  /** Did the player watch the day until the end? */
  readonly watched: boolean;
  readonly fixes: Fixes;
  /** Changes whose wrong line was found and sent back. */
  readonly sent: readonly Fix[];
  /** The last pilot, as long as nothing was changed after it. */
  readonly pilot: { readonly day: number; readonly rule: Rule } | null;
  readonly pilots: number;
  readonly end: 'started' | 'off' | null;
}

export type Step =
  | { readonly do: 'look'; readonly look: Look }
  | { readonly do: 'watched' | 'start' | 'off' }
  | { readonly do: 'take' | 'remove'; readonly fix: Fix }
  | { readonly do: 'send'; readonly fix: Fix; readonly line: number }
  | { readonly do: 'pilot'; readonly rule: Rule };

/** Clients who pay every week for something that does what was promised. Only they can say that it worked yesterday. */
export const callers = ({ jobs, cast }: Firm): readonly Shop[] =>
  SHOPS.filter((shop) => {
    const job = jobs[shop];
    return isRunning(job) && job.deal!.ware !== 'advice' && weeklyOf(job.deal!) > 0 && works(cast, job.deal!.ware);
  });

/** The phone rings on the first Monday after the four weeks. A promise to come at any time leaves fewer hours for this. */
export function ring(run: number, firm: Firm): Call {
  const possible = callers(firm);
  const care = SHOPS.reduce((sum, shop) => sum + careOf(firm.jobs[shop], WEEKS + 1), 0);
  const hours = Math.max(0, Math.floor(UNTIL_THURSDAY - care));
  return {
    shop: possible[run % possible.length]!, cause: CAUSES[run % CAUSES.length]!, all: hours, hours,
    looks: [], watched: false, fixes: {}, sent: [], pilot: null, pilots: 0, end: null,
  };
}

/** What a change costs now. A better version of something that is in place costs nothing more. */
export const takeHours = ({ fixes }: Call, fix: Fix) => (fixes[fix] ? 0 : fixHours[fix]);
export const versionOf = ({ sent }: Call, fix: Fix): Version => (sent.includes(fix) ? 'sent' : 'draft');

export const pilotOf = ({ pilot, cause, fixes }: Call): Count | null => pilot && count(pilotDays[pilot.day]!, cause, fixes);
export const mayStart = (call: Call) => call.pilot !== null && allows(pilotOf(call)!, call.pilot.rule);

/** One decision. Null when it is not possible now, and then nothing changes. */
export function apply(call: Call, step: Step): Call | null {
  const { hours, looks, fixes, sent, pilot, pilots, end } = call;
  if (end) return null;
  switch (step.do) {
    case 'look':
      return looks.includes(step.look) || hours < lookHours[step.look] ? null : { ...call, looks: [...looks, step.look], hours: hours - lookHours[step.look] };
    case 'watched':
      return call.watched || !looks.includes('watch') ? null : { ...call, watched: true };
    case 'take': {
      const cost = takeHours(call, step.fix);
      const version = versionOf(call, step.fix);
      return fixes[step.fix] === version || hours < cost ? null : { ...call, fixes: { ...fixes, [step.fix]: version }, hours: hours - cost, pilot: null };
    }
    case 'remove': {
      if (!fixes[step.fix]) return null;
      const { [step.fix]: _, ...rest } = fixes;
      return { ...call, fixes: rest, pilot: null };
    }
    case 'send': {
      if (hours < SEND_HOURS) return null;
      const isFound = flaws[step.fix] === step.line && !sent.includes(step.fix);
      return { ...call, hours: hours - SEND_HOURS, sent: isFound ? [...sent, step.fix] : sent };
    }
    case 'pilot':
      // After the first answer nobody changes the rule. A new pilot needs a new change.
      return pilot || pilots >= pilotDays.length || hours < PILOT_HOURS ? null : { ...call, hours: hours - PILOT_HOURS, pilot: { day: pilots, rule: step.rule }, pilots: pilots + 1 };
    case 'start':
      return mayStart(call) ? { ...call, end: 'started' } : null;
    case 'off':
      return { ...call, end: 'off' };
  }
}

/** All steps from the call. A step that is not possible is skipped, so an old save can never break the game. */
export const playCall = (run: number, firm: Firm, steps: readonly Step[]): Call => steps.reduce((call, step) => apply(call, step) ?? call, ring(run, firm));

export interface CallResult {
  /** A normal day before anything changed, yesterday, and a day in week 12. */
  readonly before: Count;
  readonly yesterday: Count;
  readonly later: Count;
  readonly stays: boolean;
  /** Hours that the call took. */
  readonly spent: number;
  /** What this client paid from week 5 to week 12, and what came on top or went away. */
  readonly fees: number;
  readonly paidWeeks: number;
  readonly extra: number;
  /** The whole firm until week 12, with the call and without it. */
  readonly firm: Result;
  readonly planned: Result;
}

/** What is left of the call when it is over: a normal day, the money, and the firm that goes on. */
function closeCall({ shop, cause, fixes, pilot, end, all, hours }: Call, firm: Firm) {
  const later = end === 'started' ? count(pilotDays[pilot!.day]!, cause, fixes) : count(pilotDays[0]!, 'off', {});
  const stays = end === 'started' && later.saved >= STAYS_FROM;
  const money = end === 'off' ? (['friend', FRIEND_PAY] as const) : (['wrong', later.wrong > 0 ? -WRONG_COST : 0] as const);
  return { later, stays, money, after: afterCall(firm, shop, { hours: all - hours, money, leaves: stays ? null : LAST_WEEK }) };
}
/** The firm after the call, still in week 5. */
export const firmAfter = (call: Call, firm: Firm): Firm => closeCall(call, firm).after;

/** What the decisions of week 5 mean in week 12. */
export function endOf(call: Call, firm: Firm): CallResult {
  const { shop, cause, all, hours } = call;
  const { later, stays, money, after } = closeCall(call, firm);
  const result = resultOf(after);
  const paid = result.bills.slice(WEEKS).map(({ lines }) => lines.filter((line) => line.shop === shop && line.id === 'weekly').reduce((sum, { amount }) => sum + amount, 0));
  return {
    before: count(yesterday, 'none', {}), yesterday: count(yesterday, cause, {}), later, stays, spent: all - hours,
    fees: paid.reduce((sum, amount) => sum + amount, 0), paidWeeks: paid.filter((amount) => amount > 0).length, extra: money[1],
    firm: result, planned: resultOf(firm),
  };
}
