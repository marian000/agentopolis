import { mornings } from '../sim/morning';
import { casesOf, check, goalOf, ODD_PAY, searchesOf, solvedBy, type Firm, type Shop } from '../sim/weeks';
import {
  agentLimit, BY_HAND, checkFrom, count, FRIEND_PAY, priceAt, STAYS_FROM, UNTIL_THURSDAY, versionOf, yesterday,
  type Call, type CallResult, type Cause, type Fix, type Look, type Outcome, type Request, type Rule,
} from '../sim/yesterday';
import type { Story } from './frank-stories';
import { tripInfo } from './morning';
import { searchInfo, shopInfo } from './weeks';

/** Week 5, when a client calls: who says what, and what the agents write. All people, shops, parts and prices are invented. */

interface OptionInfo {
  readonly name: string;
  readonly note: string;
}

/* The requests. */

const [CITY, NORDIC, VELO] = ['City Parts', 'Nordic Bike', 'Velo Direct'];
const [OLD, NEW] = ['Old hall', 'New hall'];
type Row = readonly [name: string, from: string | null];
interface Day {
  readonly yesterday: readonly Row[];
  readonly pilots: readonly (readonly Row[])[];
}
/** The same requests as in `sim/yesterday.ts`, in the same order. */
const rows: Readonly<Record<Shop, Day>> = {
  nora: {
    yesterday: [
      ['BX-204', CITY], ['KMC-11', NORDIC], ['HB-31', VELO], ['TR-700', null], ['PAD-55', CITY], ['SP-160', NORDIC],
      ['CR-9', VELO], ['FD-12', CITY], ['LK-88', null], ['GR-5', NORDIC], ['WH-26', CITY], ['SD-7', VELO],
    ],
    pilots: [
      [
        ['AX-14', NORDIC], ['BB-68', null], ['CS-11', CITY], ['DR-7', VELO], ['RM-203', CITY], ['ST-90', NORDIC],
        ['PD-4', null], ['HX-1', VELO], ['TB-28', CITY], ['CH-12', NORDIC], ['SH-2', VELO], ['BR-160', CITY],
      ],
      [
        ['FK-3', CITY], ['BL-20', NORDIC], ['MG-5', null], ['SC-31', VELO], ['JK-8', CITY], ['NP-44', null],
        ['TY-700', NORDIC], ['OL-1', CITY], ['LV-6', VELO], ['QR-5', null], ['GP-9', CITY], ['RD-17', NORDIC],
      ],
    ],
  },
  frank: {
    yesterday: [
      ['Paul', OLD], ['Joe', NEW], ['Rita', OLD], ['Sam', null], ['Ada', NEW], ['Leo', OLD],
      ['Kim', NEW], ['Ben', OLD], ['Ivy', null], ['Max', NEW], ['Eva', OLD], ['Tom', NEW],
    ],
    pilots: [
      [
        ['Amy', NEW], ['Dan', null], ['Lou', OLD], ['Zoe', NEW], ['Ian', OLD], ['Mia', NEW],
        ['Ned', null], ['Pam', OLD], ['Roy', OLD], ['Sue', NEW], ['Ted', OLD], ['Una', NEW],
      ],
      [
        ['Val', OLD], ['Wes', NEW], ['Abe', null], ['Bea', OLD], ['Cal', NEW], ['Dee', null],
        ['Eli', NEW], ['Fay', OLD], ['Gil', NEW], ['Hal', null], ['Ina', OLD], ['Jon', NEW],
      ],
    ],
  },
};
const fromText = (shop: Shop, from: string | null) => from ?? (shop === 'nora' ? 'No supplier' : 'No hall');
export const requestInfo = (shop: Shop, day: 'yesterday' | number, i: number) => {
  const [name, from] = (day === 'yesterday' ? rows[shop].yesterday : rows[shop].pilots[day]!)[i]!;
  return { name, from: fromText(shop, from), named: from !== null };
};

/** What is written on one request. Watching shows minutes, so a wrong answer looks as quick as a right one. */
export interface Cell {
  readonly name: string;
  readonly small: string;
  readonly text: string;
  readonly tone: 'good' | 'slow' | 'bad' | 'checked' | 'plain';
}

const minuteText: Readonly<Record<Outcome, string>> = {
  quick: '1 min', wrong: '1 min', asked: 'Asked, 2 min', hand: `By hand, ${BY_HAND} min`, checked: `Checked, ${BY_HAND} min`, missing: `By hand, ${BY_HAND} min`,
};
const minuteTone: Readonly<Record<Outcome, Cell['tone']>> = { quick: 'good', wrong: 'good', asked: 'good', hand: 'slow', checked: 'checked', missing: 'plain' };

export function yesterdayCell({ shop, cause }: Call, view: 'call' | 'watch' | 'compare', i: number): Cell {
  const { name, from } = requestInfo(shop, 'yesterday', i);
  const one: Request = yesterday[i]!;
  const outcome = count(yesterday, cause, {}).outcomes[i]!;
  if (view === 'watch') return { name, small: from, text: minuteText[outcome], tone: minuteTone[outcome] };
  if (view === 'compare') {
    if (outcome === 'hand') return { name, small: from, text: 'Never typed in', tone: 'slow' };
    if (outcome === 'wrong') return { name, small: shop === 'nora' ? 'Two parts, one code' : 'Two lifts, one number', text: shop === 'nora' ? 'Wrong part' : 'Wrong answer', tone: 'bad' };
    return { name, small: from, text: shop === 'nora' ? 'Right part' : 'Right answer', tone: 'good' };
  }
  const isQuick = outcome === 'quick' || outcome === 'asked';
  return { name, small: `$${priceAt(shop, one)}`, text: isQuick ? 'Quick' : 'Slow', tone: isQuick ? 'good' : 'slow' };
}

export function pilotCell({ shop, pilot, pilots }: Call, outcomes: readonly Outcome[] | null, i: number): Cell {
  const { name, from } = requestInfo(shop, pilot ? pilot.day : Math.min(pilots, 1), i);
  if (!outcomes) return { name, small: from, text: 'Not yet', tone: 'plain' };
  const outcome = outcomes[i]!;
  const texts: Readonly<Record<Outcome, string>> = {
    quick: 'Right, 1 min', asked: 'Asks first, 2 min', hand: 'Not used', checked: `Checked, ${BY_HAND} min`,
    wrong: shop === 'nora' ? 'Wrong part' : 'Wrong answer', missing: shop === 'nora' ? 'In no catalog' : 'On no sheet',
  };
  return { name, small: from, text: texts[outcome], tone: outcome === 'wrong' ? 'bad' : minuteTone[outcome] };
}

/* The call, and looking for the reason. */

export const callQuotes: Readonly<Record<Shop, string>> = {
  nora: 'Last week it was great. Yesterday I lost my whole day! Did you change something?',
  frank: 'Last week it was great. Yesterday it was as loud as before! Did you change something?',
};
export const callText = 'You changed nothing. But look around.';

export const lookInfo: Readonly<Record<Shop, Readonly<Record<Look, OptionInfo>>>> = {
  nora: {
    watch: { name: 'Watch Nora', note: 'The same 12 requests, next to her' },
    compare: { name: 'Compare with the orders', note: 'What was asked, what arrived' },
    test: { name: 'Run the old test', note: 'The cases from your visit' },
  },
  frank: {
    watch: { name: 'Watch Dana', note: 'The same 12 questions, next to her' },
    compare: { name: 'Compare with the workshop', note: 'What Dana said, what was true' },
    test: { name: 'Run the old test', note: 'The cases from your visit' },
  },
};

/** What one look proves. It describes, and the player finds the repair. */
export function noteFrom({ shop, cause }: Call, { cast, jobs }: Firm, look: Look): string {
  const { used, wrong, outcomes } = count(yesterday, cause, {});
  const { ware } = jobs[shop].deal!;
  const checked = outcomes.filter((one) => one === 'checked').length;
  const isNora = shop === 'nora';
  if (look === 'test') return `The ${casesOf(shop, cast)} cases from your visit: ${solvedBy(cast, ware)} work, and you promised ${goalOf(ware)}. The test is green.`;
  if (look === 'watch') {
    if (cause === 'screen') return isNora ? `${12 - used} of 12 times Nora worked in the new ordering screen. Your page stayed closed.` : `${12 - used} of 12 times Dana stood at the new desk. Your screen stayed on the old one.`;
    if (cause === 'merge') return isNora ? `Nora used your page 12 of 12 times and ordered at once. ${wrong} opened parcels wait at the door.` : `Dana used your screen 12 of 12 times and answered at once. ${wrong} people came for nothing.`;
    return `The answer came in 1 minute. Then ${isNora ? 'Nora' : 'Gus'} checked ${checked} of 12 on paper, ${BY_HAND} minutes each.`;
  }
  if (cause === 'screen') return isNora ? `${used} requests reached your system: ${used} right parts. ${12 - used} were never typed in.` : `${used} questions reached your system: ${used} right answers. ${12 - used} were never typed in.`;
  if (cause === 'merge') return isNora ? `12 requests, ${12 - wrong} right parts. The ${wrong} wrong ones have a code that two suppliers use.` : `12 questions, ${12 - wrong} right answers. The ${wrong} wrong ones have a lift number that both halls use.`;
  return isNora ? '12 requests, 12 right parts.' : '12 questions, 12 right answers.';
}

/** The cases that were promised in the contract, tried once more. */
export function oldTest({ shop }: Call, { cast, jobs }: Firm): readonly { readonly text: string; readonly works: boolean }[] {
  const { solved } = check(cast, jobs[shop].deal!.ware, 'seen');
  const texts = shop === 'nora' ? searchesOf(cast.nora).map(({ id }) => searchInfo[id]!.text) : mornings[cast.frank].trips.map(({ id }) => tripInfo[id]!.text);
  return texts.map((text, i) => ({ text, works: solved[i]! }));
}

/** What the person says at one request. */
export const bubbles: Readonly<Record<Shop, Readonly<Record<Outcome, string>>>> = {
  nora: { quick: 'Found it. Ordered!', wrong: 'Found it. Ordered!', asked: 'Which supplier?', hand: 'Where do I search here?', checked: 'Is it really right?', missing: 'Nobody has it' },
  frank: { quick: 'I can tell you now!', wrong: 'I can tell you now!', asked: 'Which hall is it in?', hand: 'My screen is over there', checked: 'Gus, is this right?', missing: 'It is on no sheet' },
};

/** What stands or hangs in the shop since last week. */
export const newThing: Readonly<Record<Shop, Readonly<Record<Cause, string>>>> = {
  nora: { screen: 'New ordering screen', merge: 'City Parts and Nordic Bike: one catalog now!', checks: `New rule: over $${checkFrom.nora}, check on paper` },
  frank: { screen: 'New front desk', merge: 'Now with a second hall!', checks: `New rule: over $${checkFrom.frank}, Gus checks` },
};

/* The repairs. */

export interface CodeLine {
  readonly sign: '+' | '-' | ' ';
  readonly code: string;
  readonly means: string;
}

export const fixInfo: Readonly<Record<Shop, Readonly<Record<Fix, OptionInfo>>>> = {
  nora: {
    move: { name: 'Put it into the ordering screen', note: 'Nora does not open a second page' },
    match: { name: 'Match supplier and code together', note: 'One code can belong to two suppliers' },
    check: { name: 'Check only the unclear orders', note: 'Clear orders go out at once' },
    model: { name: 'Use a bigger model', note: 'The newest one, it costs more' },
  },
  frank: {
    move: { name: 'Put it on the new desk', note: 'Dana does not walk back to the old one' },
    match: { name: 'Match hall and lift together', note: 'One number can belong to two lifts' },
    check: { name: 'Check only the unclear answers', note: 'Clear answers go out at once' },
    model: { name: 'Use a bigger model', note: 'The newest one, it costs more' },
  },
};

/** What the agent says about its own work. It always sounds good. */
export function agentSays(call: Call, fix: Fix): string {
  const isNora = call.shop === 'nora';
  if (versionOf(call, fix) === 'sent') return isNora ? 'You are right. When nobody named the supplier, it now asks first.' : 'You are right. When nobody named the hall, it now asks first.';
  switch (fix) {
    case 'move':
      return isNora ? 'Your search now sits inside the ordering screen. Same search, new place.' : 'Your screen now stands on the new desk. Same program, new place.';
    case 'match':
      return isNora ? 'It now looks for supplier and code together. No more mix-ups, ever!' : 'It now looks for hall and lift together. No more mix-ups, ever!';
    case 'check':
      return isNora ? 'Nora now checks far fewer orders. It saves a lot of time!' : 'Gus now checks far fewer answers. It saves a lot of time!';
    case 'model':
      return isNora ? 'The biggest model reads every code now. Bigger is smarter, so this should help.' : 'The biggest model reads every question now. Bigger is smarter, so this should help.';
  }
}

/** The change, line by line. Both shops get the same change with other names. */
export function linesOf(call: Call, fix: Fix): readonly CodeLine[] {
  const { shop, cause } = call;
  const isNora = shop === 'nora';
  const isSent = versionOf(call, fix) === 'sent';
  const [thing, key, from, list, places] = isNora ? ['part', 'request', 'supplier', 'catalog', 'suppliers'] : ['plan', 'lift', 'hall', 'sheet', 'halls'];
  const askWhenOpen = isNora ? 'If nobody named the supplier, do the next line.' : 'If nobody named the hall, do the next line.';
  const giveBack = isNora ? 'Give back the part that was found.' : 'Give back what the sheet says.';
  const before: CodeLine = { sign: '-', code: `${thing} = ${list}.find(${key})`, means: isNora ? 'Before: look for the code in the catalog.' : 'Before: look for the lift number on the sheet.' };
  switch (fix) {
    case 'move':
      return isNora
        ? [
            { sign: '-', code: 'open_page("parts.html")', means: 'Before: a page of its own, which Nora has to open.' },
            { sign: '+', code: 'panel = order_screen.add_panel(find_part)', means: 'Add your search to the ordering screen.' },
            { sign: '+', code: 'panel.read(order_screen.request_field)', means: 'Take what Nora types there.' },
            { sign: ' ', code: 'show(find_part(request))', means: 'Show the part, as before.' },
          ]
        : [
            { sign: '-', code: 'screen = desks["old"].screen', means: 'Before: the screen on the old desk.' },
            { sign: '+', code: 'screen = desks["new"].screen', means: 'The screen on the new desk.' },
            { sign: '+', code: 'screen.read(phone.question)', means: 'Take the question that comes in there.' },
            { sign: ' ', code: 'screen.show(answer(question))', means: 'Show the answer, as before.' },
          ];
    case 'match':
      return [
        { sign: '+', code: `if ${from} is None:`, means: askWhenOpen },
        isSent
          ? { sign: '+', code: `    return ask_first(${key})`, means: 'Ask a person, and stop here.' }
          : { sign: '+', code: `    ${from} = ${places}[0]`, means: isNora ? 'Take the first supplier in the list.' : 'Take the first hall in the list.' },
        before,
        { sign: '+', code: `${thing} = ${list}.find(${key}, ${from})`, means: isNora ? 'Look for the code at this supplier only.' : 'Look for the lift in this hall only.' },
        { sign: ' ', code: `return ${thing}`, means: giveBack },
      ];
    case 'check': {
      const isRuled = cause === 'checks';
      const open: CodeLine = { sign: isSent && !isRuled ? ' ' : '+', code: `if ${from} is None:`, means: askWhenOpen };
      const old: CodeLine = isRuled
        ? { sign: '-', code: `if ${from} is None or price > ${checkFrom[shop]}:`, means: isNora ? `Before: if nobody named the supplier, or it costs more than $${checkFrom[shop]}, do the next line.` : `Before: if nobody named the hall, or it costs more than $${checkFrom[shop]}, do the next line.` }
        : { ...open, sign: '-' };
      return [
        ...(isSent && !isRuled ? [] : [old]),
        isSent ? open : { sign: '+', code: `if price > ${agentLimit[shop]}:`, means: `If it costs more than $${agentLimit[shop]}, do the next line.` },
        { sign: ' ', code: `    wait_for_person(${isNora ? 'order' : 'answer'})`, means: 'Wait until a person has looked at it.' },
        { sign: ' ', code: `send(${isNora ? 'order' : 'answer'})`, means: 'Send it.' },
      ];
    }
    case 'model':
      return [
        before,
        { sign: '+', code: `${thing} = big_model.find(${key}, ${list})`, means: isNora ? 'Let the big model look for the code in the catalog.' : 'Let the big model look for the lift number on the sheet.' },
        { sign: ' ', code: `return ${thing}`, means: giveBack },
      ];
  }
}
export const nothingWrong = 'The agent: “That line does what you asked for. I changed nothing.”';

/* The pilot. */

export const ruleNames = (shop: Shop): Readonly<Record<keyof Rule, string>> => ({
  quick: 'Solved quickly, at least',
  wrong: shop === 'nora' ? 'Wrong parts, at most' : 'Wrong answers, at most',
  checking: 'Checking and asking, at most',
});
export const ruleText = (part: keyof Rule, value: number) => (part === 'quick' ? (value === 12 ? 'All 12' : `${value} of 12`) : part === 'wrong' ? (value === 0 ? 'Zero' : `Up to ${value}`) : `${value} min`);

/* Week 12. */

export function lastStory({ shop, end }: Call, { stays, later, firm }: CallResult): Story & { readonly says: string; readonly think: string } {
  const { person } = shopInfo[shop];
  const isNora = shop === 'nora';
  if (end === 'off') {
    return {
      tone: 'costly', title: 'You switched it off',
      says: isNora ? 'That was honest. I told a friend about you.' : 'Nobody ever told me to stop paying them. I told a friend about you.',
      text: `${person} paid for two more weeks. One visit to the friend brought $${FRIEND_PAY}.`,
      think: 'What would you count every week, so that you see it before the phone rings?',
    };
  }
  if (stays) {
    const hourly = firm.hourly[shop]!;
    return {
      tone: 'good', title: `${person} stays`,
      says: isNora ? 'I forgot that it is there. That is the best thing I can say about it.' : 'Dana has not run all week. Gus even whistles.',
      text: `It saves ${later.saved} minutes a day again.`,
      think: hourly < ODD_PAY ? 'This client takes more of your time than it pays for. What would you change in the contract?' : 'How would you notice the next change without a call?',
    };
  }
  return {
    tone: 'bad', title: `All promises kept. ${person} leaves.`,
    says: later.wrong ? (isNora ? 'It does what the contract says. And I send parts back every day.' : 'It does what the contract says. And people come here for nothing.') : 'You did all that is in the contract. It does not help me any more.',
    text: `${person} keeps a system that saves at least ${STAYS_FROM} minutes a day.`,
    think: 'Your old test was green the whole time. What did it not measure?',
  };
}

export const minutesText = (minutes: number) => (minutes < 0 ? `Loses ${-minutes} min` : `${minutes} min`);

export const yesterdaySimplified =
  `Real changes come with more than one reason, and nobody hands you twelve clear requests. Here only one thing changed, agents make their mistake in one line, and a pilot takes two hours. The ${UNTIL_THURSDAY} hours until Thursday, the minutes, the prices and the ${STAYS_FROM} minutes that decide are invented. Twelve requests are a small sample: a rare mistake can still hide.`;

/** One sentence above the twelve requests. */
export function viewText({ shop }: Call, view: 'call' | Look): string {
  const isNora = shop === 'nora';
  switch (view) {
    case 'call':
      return isNora ? 'Yesterday, 12 parts to find. Only 4 were quick. Before that, all 12 were.' : 'Yesterday, 12 customers with a question. Only 4 were quick. Before that, all 12 were.';
    case 'watch':
      return isNora ? 'Stand next to Nora and count the minutes.' : 'Stand next to Dana and count the minutes.';
    case 'compare':
      return isNora ? 'What Nora needed, and what arrived.' : 'What Dana said, and what was true.';
    case 'test':
      return 'The test from your contract. It ran again this morning.';
  }
}

/** The dearest request of yesterday. It helps to read a limit in the code. */
export const dearest = (shop: Shop) => Math.max(...yesterday.map((one) => priceAt(shop, one)));
