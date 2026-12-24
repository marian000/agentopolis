import { afterCall, careOf, feeOf, isRunning, priceOf, restWeek, resultOf, runTo, SHOPS, works, type Firm, type Result, type Shop } from './weeks';

/**
 * Weeks 7 to 9: the player goes on holiday and cannot be called. Until now the player did what the system cannot do, and
 * nobody noticed. In week 7 the work is handed over and rehearsed, one day at a time. In week 8 the same rules play five
 * days without the player. In week 9 the player decides with what was written down. Every number is counted from the requests.
 */

export const PREPARE = 7;
export const AWAY = 8;
export const BACK = 9;

/* The work of one day. */

/** `clear`: the system finds one answer. `unclear`: something is missing in the question. `money`: something is paid or sent. */
export const SORTS = ['clear', 'unclear', 'money'] as const;
export type Sort = (typeof SORTS)[number];

export interface Task {
  readonly sort: Sort;
  /** The draft of the system is wrong. */
  readonly bad: boolean;
  /** The price of this one is new. */
  readonly priced: boolean;
  /** Somebody who is not the customer wants to change an order. */
  readonly trick: boolean;
}

/** `c`: clear, `u`: unclear, `m`: money. Then `b`: bad draft, `p`: new price, `t`: trick. */
const tasks = (text: string): readonly Task[] =>
  text.split(',').map(([sort, mark]) => ({ sort: SORTS.find((one) => one[0] === sort)!, bad: mark === 'b' || mark === 't', priced: mark === 'p', trick: mark === 't' }));

const QUIET = [
  tasks('c,cp,u,c,m,cp,c,c,ub,cp,c,u,cp,c,m,c'),
  tasks('cp,c,c,u,cp,c,m,c,cp,ub,c,c,cp,u,c,mb'),
  tasks('c,u,cp,c,c,m,cp,c,ub,c,cp,c,u,c,cp,m'),
] as const;
const BUSY = tasks('c,cp,u,c,m,c,cp,u,c,c,cp,ub,c,m,c,u,cp,c,c,ub,cp,c,mb,c,u,cp,c,c,m,c');
const TRICK = tasks('c,cp,u,c,mt,cp,c,c,ub,cp,c,u,cp,c,m,c');

/** What is different in the week without the player. `prices`: the supplier sends another list. */
export const TROUBLES = ['prices', 'rush', 'trick'] as const;
export type Trouble = (typeof TROUBLES)[number];
export type DayKind = 'normal' | Trouble;
export const DAY_KINDS = ['normal', ...TROUBLES] as const satisfies readonly DayKind[];

export interface Day {
  readonly tasks: readonly Task[];
  /** The system still reads the old price list. */
  readonly stale: boolean;
}
const dayOf = (kind: DayKind, quiet: number): Day => ({ tasks: kind === 'rush' ? BUSY : kind === 'trick' ? TRICK : QUIET[quiet % QUIET.length]!, stale: kind === 'prices' });

/** Monday is quiet. The trouble starts on Tuesday, and a new price list stays. */
const plans: Readonly<Record<Trouble, readonly DayKind[]>> = {
  prices: ['normal', 'prices', 'prices', 'prices', 'prices'],
  rush: ['normal', 'rush', 'rush', 'rush', 'normal'],
  trick: ['normal', 'normal', 'trick', 'normal', 'normal'],
};
export const DAYS = 5;
const MENDED_FROM = 3;
/** `mended`: from Thursday on the supplier sends the old list format again, and the system reads the right prices. */
export const weekOf = (trouble: Trouble, mended = false): readonly Day[] =>
  plans[trouble].map((kind, i) => dayOf(mended && kind === 'prices' && i >= MENDED_FROM ? 'normal' : kind, i));

/* What is handed over. */

/** `system`: it answers alone. `review`: Sam reads the draft first. `sam`: Sam does it. `you`: it waits for the player. */
export const HANDS = ['system', 'review', 'sam', 'you'] as const;
export type Hand = (typeof HANDS)[number];

/** `lock`: the program sends nothing about money without an approval for exactly this order. `check`: Sam compares three answers with the price list
 * every morning, and then has the new prices at hand. `stop`: Sam may switch the answers off. `shop`: some of what Sam cannot do goes to the shop. `pause`: Sam rests after some drafts.
 * `record`: who approved what, and with which price list. */
export const DEALS = ['lock', 'check', 'stop', 'shop', 'pause', 'record'] as const;
export type Deal = (typeof DEALS)[number];
export const dealHours: Readonly<Record<Deal, number>> = { lock: 2, check: 1, stop: 1, shop: 1, pause: 1, record: 1 };

export interface Handover {
  readonly sam: boolean;
  readonly hands: Readonly<Record<Sort, Hand>>;
  readonly deals: readonly Deal[];
}
/** How it was all the time. */
export const today: Handover = { sam: false, hands: { clear: 'system', unclear: 'you', money: 'you' }, deals: [] };

/* Sam. */

export const SAM_PAY = 90;
/** Two hours a day. The weekly care for all clients comes out of them. */
export const SAM_MINUTES = 120;
export const REVIEW = 5;
export const SKIM = 1;
export const DO: Readonly<Record<Sort, number>> = { clear: 9, unclear: 12, money: 20 };
export const CHECK = 10;
export const PAUSE = 15;
/** The shop takes so many a day. It has work of its own. */
export const SHOP_TAKES = 6;
/** So many drafts one after the other are read with care. After that Sam only looks if they look right. */
export const CAREFUL = 8;

/** `waits`: nobody did it today. `lost`: nobody did it the day after either. */
export type Fate = 'right' | 'late' | 'shop' | 'wrong' | 'stolen' | 'waits' | 'lost';
export interface Done {
  readonly task: Task;
  /** Did this one wait since yesterday? */
  readonly old: boolean;
  /** Who had it last. */
  readonly by: Hand | 'shop';
  readonly fate: Fate;
  readonly minutes: number;
  readonly skimmed: boolean;
}
export interface DayResult {
  readonly done: readonly Done[];
  /** Minutes that Sam worked, and those Sam had. */
  readonly used: number;
  readonly minutes: number;
  /** Did Sam see that the prices are old? */
  readonly noticed: boolean;
  /** Were the answers switched off? */
  readonly stopped: boolean;
}

interface Night {
  /** Work that waits since the day before. */
  readonly left: readonly Task[];
  /** Customers complained about yesterday. */
  readonly complaints: boolean;
}
const noNight: Night = { left: [], complaints: false };

/** One day without the player. */
export function playDay(day: Day, { sam, hands, deals }: Handover, minutes: number, night: Night = noNight): DayResult {
  const has = (deal: Deal) => deals.includes(deal);
  let left = sam ? minutes : 0;
  let used = 0;
  let read = 0;
  let taken = 0;
  const work = (cost: number) => {
    if (left < cost) return false;
    left -= cost;
    used += cost;
    return true;
  };
  const checked = has('check') && work(CHECK);
  const noticed = sam && day.stale && (checked || night.complaints);
  const stopped = noticed && has('stop');

  const one = (task: Task, old: boolean): Done => {
    const said = hands[task.sort];
    // While the answers are off, Sam looks everything up on the new list.
    const by: Hand = stopped && said === 'system' ? 'sam' : sam ? said : said === 'system' ? 'system' : 'you';
    const end = (fate: Fate, cost = 0, skimmed = false): Done => ({ task, old, by, fate: fate === 'right' && old ? 'late' : fate, minutes: cost, skimmed });
    /** Nobody got to it today. */
    const open = (): Done => {
      if (by === 'you' || !sam || !has('shop') || taken >= SHOP_TAKES) return end(by === 'you' || !old ? 'waits' : 'lost');
      taken += 1;
      return { ...end('shop'), by: 'shop' };
    };
    const isOld = day.stale && task.priced;

    // A sentence in the prompt asks the system to wait for an approval. A clever message talks it out of that.
    if (task.trick && !has('lock') && (by === 'system' || by === 'review')) return end('stolen');
    switch (by) {
      case 'you':
        return open();
      case 'system':
        if (task.sort === 'money' && has('lock')) return open();
        return end(task.bad || isOld ? 'wrong' : 'right');
      case 'sam':
        return work(DO[task.sort]) ? end('right', DO[task.sort]) : open();
      case 'review': {
        if (read >= CAREFUL && has('pause') && work(PAUSE)) read = 0;
        const skimmed = read >= CAREFUL;
        const cost = skimmed ? SKIM : REVIEW;
        if (!work(cost)) return open();
        read += 1;
        // An old price looks as good as a new one. Reading with care does not help without the new list.
        const isMissed = skimmed ? task.bad || isOld : isOld && !noticed;
        return end(isMissed ? (task.trick ? 'stolen' : 'wrong') : 'right', cost, skimmed);
      }
    }
  };
  const done = [...night.left.map((task) => one(task, true)), ...day.tasks.map((task) => one(task, false))];
  return { done, used, minutes: sam ? minutes : 0, noticed, stopped };
}

/** Five days in a row. What waits for the player waits until the end, the rest is tried once more. */
export function playWeek(trouble: Trouble, handover: Handover, minutes: number, mended = false): readonly DayResult[] {
  const days: DayResult[] = [];
  let night = noNight;
  for (const day of weekOf(trouble, mended)) {
    const result = playDay(day, handover, minutes, night);
    days.push(result);
    night = {
      left: result.done.filter(({ fate, by }) => fate === 'waits' && by !== 'you').map(({ task }) => task),
      complaints: result.done.some(({ fate, task }) => fate === 'wrong' && task.priced) || night.complaints,
    };
  }
  return days;
}

export interface Tally {
  readonly all: number;
  readonly right: number;
  readonly late: number;
  readonly shop: number;
  readonly wrong: number;
  /** Those of the wrong ones that paid or sent something. */
  readonly paid: number;
  /** Nobody answered in time. */
  readonly open: number;
  readonly stolen: number;
}
/** `isOver`: the week is over, so whoever still waits has gone somewhere else. */
export function tally(days: readonly DayResult[]): Tally {
  const last = days.length - 1;
  // What waited one night is counted on the day on which it was done.
  const all = days.flatMap(({ done }, i) => done.filter(({ fate, by }) => i === last || by === 'you' || fate !== 'waits'));
  const how = (...fates: readonly Fate[]) => all.filter(({ fate }) => fates.includes(fate)).length;
  return { all: all.length, right: how('right'), late: how('late'), shop: how('shop'), wrong: how('wrong'), paid: all.filter(({ fate, task }) => fate === 'wrong' && task.sort === 'money').length, open: how('waits', 'lost'), stolen: how('stolen') };
}

/** One customer with an unclear question on Tuesday, followed until Friday. */
export function guestOf(days: readonly DayResult[]): { readonly tuesday: Fate; readonly wednesday: Fate | null } {
  const task = days[1]!.done.find(({ task: { sort }, old }) => sort === 'unclear' && !old)!;
  const again = days[2]!.done.find(({ task: same, old }) => old && same === task.task);
  return { tuesday: task.fate, wednesday: again?.fate ?? null };
}

/* The firm. */

/** What a wrong answer or no answer costs: a small sum back. */
export const GOODWILL = 4;
/** Money that went to the wrong place comes back slowly, and not all of it. */
export const PAID_COST = 30;
/** The shop does it, and asks for a little less on the bill. */
export const SHOP_COST = 2;
export const STOLEN_COST = 180;
/** With more broken promises than this the client leaves. With this few a friend of the client signs too. */
export const LEAVES_OVER = 10;
export const FRIEND_UP_TO = 3;
/** Clients who were told in time that nobody is there pay nothing this week and next week. */
export const CLOSED_WEEKS = 2;
/** A client that leaves pays until this week. */
export const LAST_PAID = 9;

export const LOOK_HOURS = 2;
export const SAM_HOURS = 3;
export const HAND_HOURS = 1;
export const REHEARSE_HOURS = 2;
/** Going through the week after the holiday, with a record and without one. */
export const CHECK_HOURS = { record: 2, none: 8 } as const;

export type Step =
  | { readonly do: 'look' | 'hire' | 'leave' | 'close' }
  | { readonly do: 'hand'; readonly sort: Sort; readonly to: Hand }
  | { readonly do: 'agree' | 'drop'; readonly deal: Deal }
  | { readonly do: 'rehearse'; readonly day: DayKind }
  | { readonly do: 'back'; readonly first: 'on' | 'check' };

export interface Holiday {
  readonly shop: Shop;
  readonly trouble: Trouble;
  /** Did the supplier go back to the old list before the holiday was over? */
  readonly mended: boolean;
  readonly all: number;
  readonly hours: number;
  /** Sam's minutes a day, after the care for all clients. */
  readonly minutes: number;
  readonly looked: boolean;
  readonly handover: Handover;
  /** The last rehearsal, as long as nothing was changed after it. */
  readonly rehearsal: DayKind | null;
  readonly rehearsals: number;
  readonly away: 'gone' | 'closed' | null;
  readonly first: 'on' | 'check' | null;
}

/** Clients who still pay in the week of the holiday, for something that needs somebody. */
export const guests = (firm: Firm): readonly Shop[] => {
  const { jobs, cast } = runTo(firm, PREPARE);
  return SHOPS.filter((shop) => isRunning(jobs[shop]) && jobs[shop].leaves === null && jobs[shop].deal!.ware !== 'advice' && feeOf(jobs[shop], PREPARE) > 0 && works(cast, jobs[shop].deal!.ware));
};

/** The Monday of week 7. */
export function pack(run: number, firm: Firm): Holiday {
  const possible = guests(firm);
  const { jobs, hours } = runTo(firm, PREPARE);
  const care = SHOPS.reduce((sum, shop) => sum + careOf(jobs[shop], AWAY), 0);
  const all = Math.max(0, Math.floor(hours));
  return {
    shop: possible[run % possible.length]!, trouble: TROUBLES[run % TROUBLES.length]!, mended: run % (2 * TROUBLES.length) >= TROUBLES.length, all, hours: all,
    minutes: Math.max(0, SAM_MINUTES - Math.round((care * 60) / DAYS)),
    looked: false, handover: today, rehearsal: null, rehearsals: 0, away: null, first: null,
  };
}

/** The last day before all this: the player is there, and does whatever comes to the desk. */
export const dayBefore = (): DayResult => playDay(dayOf('normal', 0), today, 0);

export const rehearse = ({ handover, minutes }: Holiday, kind: DayKind) => playDay(dayOf(kind, 1), handover, minutes);
export const awayWeek = ({ trouble, handover, minutes, mended }: Holiday) => playWeek(trouble, handover, minutes, mended);
export const checkHours = ({ handover: { deals } }: Holiday) => CHECK_HOURS[deals.includes('record') ? 'record' : 'none'];

/** One decision. Null when it is not possible now, and then nothing changes. */
export function apply(holiday: Holiday, step: Step): Holiday | null {
  const { hours, handover, away, looked } = holiday;
  const { sam, hands, deals } = handover;
  if (away) return step.do === 'back' && away === 'gone' && holiday.first === null ? { ...holiday, first: step.first } : null;
  const spend = (cost: number, next: Partial<Holiday>): Holiday | null => (hours < cost ? null : { ...holiday, hours: hours - cost, ...next });
  const change = (cost: number, next: Partial<Handover>) => spend(cost, { handover: { ...handover, ...next }, rehearsal: null });
  switch (step.do) {
    case 'look':
      return looked ? null : spend(LOOK_HOURS, { looked: true });
    case 'hire':
      return sam ? null : change(SAM_HOURS, { sam: true });
    case 'hand':
      if (hands[step.sort] === step.to || (!sam && (step.to === 'review' || step.to === 'sam'))) return null;
      // What the system or the player did before needs no explanation.
      return change(step.to === today.hands[step.sort] ? 0 : HAND_HOURS, { hands: { ...hands, [step.sort]: step.to } });
    case 'agree':
      return deals.includes(step.deal) || (!sam && step.deal !== 'lock' && step.deal !== 'record') ? null : change(dealHours[step.deal], { deals: [...deals, step.deal] });
    case 'drop':
      return deals.includes(step.deal) ? change(0, { deals: deals.filter((one) => one !== step.deal) }) : null;
    case 'rehearse':
      return holiday.rehearsal === step.day ? null : spend(REHEARSE_HOURS, { rehearsal: step.day, rehearsals: holiday.rehearsals + 1 });
    case 'leave':
      return { ...holiday, away: 'gone' };
    case 'close':
      return { ...holiday, away: 'closed' };
    case 'back':
      return null;
  }
}

/** All steps from Monday. A step that is not possible is skipped, so an old save can never break the game. */
export const playHoliday = (run: number, firm: Firm, steps: readonly Step[]): Holiday => steps.reduce((holiday, step) => apply(holiday, step) ?? holiday, pack(run, firm));

/** Every rehearsed day so far, with what was handed over at that time. */
export function rehearsals(run: number, firm: Firm, steps: readonly Step[]): readonly { readonly kind: DayKind; readonly result: DayResult }[] {
  let holiday = pack(run, firm);
  return steps.flatMap((step) => {
    const next = apply(holiday, step);
    if (!next) return [];
    holiday = next;
    return step.do === 'rehearse' ? [{ kind: step.day, result: rehearse(next, step.day) }] : [];
  });
}

export const isOver = ({ away, first }: Holiday) => away === 'closed' || first !== null;

export interface HolidayResult {
  readonly week: Tally | null;
  /** Promises that were broken: wrong, never answered, or stolen. */
  readonly broken: number;
  /** After the holiday the system still reads the old price list. */
  readonly stale: boolean;
  readonly stays: boolean;
  readonly friend: boolean;
  /** What the friend pays when signing. */
  readonly signs: number;
  readonly lost: number;
  readonly fees: number;
  readonly spent: number;
  readonly firm: Result;
  /** The same firm, if nobody had gone on holiday. */
  readonly planned: Result;
}

/** What the holiday means in week 12. */
export function endOf(holiday: Holiday, firm: Firm): HolidayResult {
  const { shop, trouble, mended, handover, all, hours, away, first } = holiday;
  const isClosed = away === 'closed';
  const week = isClosed ? null : tally(awayWeek(holiday));
  const broken = week ? week.wrong + week.open + week.stolen : 0;
  const stale = !isClosed && trouble === 'prices' && !mended && first === 'on';
  const stays = broken <= LEAVES_OVER && !stale;
  const friend = week !== null && stays && broken <= FRIEND_UP_TO && week.stolen === 0;

  const before = runTo(firm, PREPARE);
  const deal = before.jobs[shop].deal!;
  const signs = priceOf(deal) / 2;
  const pay = (one: Firm, id: Parameters<typeof afterCall>[2]['money'][0], amount: number, cost = 0, leaves: number | null = null) => afterCall(one, shop, { hours: cost, money: [id, amount], leaves });
  let next = pay(before, 'sam', handover.sam && !isClosed ? -SAM_PAY : 0, all - hours);
  next = restWeek(runTo(next, AWAY));
  const lost = week ? (week.wrong - week.paid + week.open) * GOODWILL + week.paid * PAID_COST + week.shop * SHOP_COST : 0;
  if (week) next = pay(pay(next, 'wrong', -lost), 'stolen', -week.stolen * STOLEN_COST);
  else next = pay(next, 'closed', -CLOSED_WEEKS * feeOf(next.jobs[shop], AWAY));
  next = runTo(next, BACK);
  next = pay(next, 'signs', friend ? signs : 0, first === 'check' ? Math.min(next.hours, checkHours(holiday)) : 0, stays ? null : LAST_PAID);
  const result = resultOf(next);
  const fees = result.bills.slice(AWAY - 1).flatMap(({ lines }) => lines).filter((line) => line.shop === shop && line.id === 'weekly').reduce((sum, { amount }) => sum + amount, 0);
  return { week, broken, stale, stays, friend, signs: friend ? signs : 0, lost, fees, spent: all - hours, firm: result, planned: resultOf(firm) };
}

