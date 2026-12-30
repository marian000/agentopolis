import { CLAIMS, FIELDS, HOLDS, PRICE, sameVersion, TODAY, WEEK, type Back, type Check, type Claim, type Ending, type Field, type Hands, type How, type Outcome, type Paper, type Part, type Person, type Refusal, type Step, type Version, type visible, type Wrong } from '../sim/summit';

/** All texts of Summit Home Warranty. The rules are in `sim/summit.ts`; every number comes from there. */

export type Seen = ReturnType<typeof visible>;
export type Opened = NonNullable<Seen['claims'][number]['open']>;
export type Page = 'claim' | 'readers' | 'build' | 'tell';

export const dollars = (money: number) => `${money < 0 ? '−' : ''}$${Math.abs(Math.round(money)).toLocaleString('en-US')}`;
/** What a bill of a week makes in a month, to ten dollars. */
export const monthly = (week: number) => dollars(Math.round((week * 52) / 12 / 10) * 10);
export const callText = (cost: number) => `$${cost.toFixed(2)}`;

/* The claims */

interface Case { readonly what: string; readonly say: string; readonly amount: number }
const cases: readonly Case[] = [
  { what: 'Dishwasher', say: '“It fills, then it hums and stops.”', amount: 180 },
  { what: 'Oven', say: '“The door no longer closes. We bought it with the house.”', amount: 240 },
  { what: 'Dryer', say: '“The drum has stopped turning.”', amount: 130 },
  { what: 'Boiler', say: '“No hot water since Sunday.”', amount: 410 },
  { what: 'Fridge', say: '“It is warm at the top and freezes at the bottom.”', amount: 220 },
  { what: 'Washing machine', say: '“It leaks again, from the same corner.”', amount: 260 },
  { what: 'Heat pump', say: '“It runs all night and the house stays cold.”', amount: 520 },
  { what: 'Water heater', say: '“It clicks, and then nothing happens.”', amount: 190 },
];
const names = [
  'Dale Morgan', 'Priya Nair', 'Walt Jensen', 'Rosa Kim', 'Omar Haddad', 'June Alvarez', 'Carl Whitaker', 'Tess Coleman', 'Nora Blake', 'Sam Ortiz', 'Lena Fischer', 'Hugo Reyes', 'Amy Chen', 'Dean Foster', 'Ivy Novak',
  'Marcus Webb', 'Ruth Adler', 'Leo Santos', 'Gina Russo', 'Paul Egan', 'Tara Singh', 'Neil Burke', 'Ana Costa', 'Joel Marsh', 'Edith Lowe', 'Ravi Patel', 'Kim Dawson', 'Otto Lang', 'Bea Turner', 'Ian Sharp', 'Mona Aziz',
  'Gus Heller', 'Faye Conway', 'Troy Banks', 'Elsa Berg', 'Vic Romano', 'Joan Pierce', 'Abel Cruz', 'Cora Wells', 'Finn Doyle',
] as const;
/** Everybody can have an odd claim or an easy one, so a name and a machine say nothing. */
export function customerOf(run: number, id: number): Case & { readonly name: string } {
  const at = (step: number, size: number) => (((run * step + id) % size) + size) % size;
  return { name: names[at(7, CLAIMS)]!, ...cases[at(3, cases.length)]! };
}
const DEDUCTIBLE = 150;
const refused = ({ old, clue, photo }: Claim) => old || clue || photo;
/** What the letter to the customer says. */
export function decisionText(claim: Claim, amount: number, wrong: Wrong | null): string {
  if (wrong === 'letter') return 'Refused';
  if (wrong === 'sum') return `Pays ${dollars(amount + DEDUCTIBLE)}`;
  return refused(claim) && !wrong ? 'Refused' : `Pays ${dollars(amount)}`;
}
export function reasonText({ letter, old, clue, photo, odd }: Claim): string {
  if (old) return 'The same part was replaced in March, so the repair company has to do it again for free.';
  if (clue) return 'The contract asks for a yearly service, and the history shows that the last one was skipped.';
  if (photo) return 'The photo shows damage from a flood. No text mentions it.';
  if (letter) return 'A letter added to the contract in 2024 covers it. The contract itself says no.';
  return odd ? 'Two parts are broken, and the deductible counts once.' : 'The contract covers it. Nothing special.';
}
export const wrongText: Readonly<Record<Wrong, string>> = {
  letter: 'It never got the letter of 2024 that covers this.',
  old: 'It missed an old report: the same part was replaced in March.',
  clue: 'The contract asks for a yearly service, and nobody looked for it in the history.',
  photo: 'Only the photo shows the flood, and no part looks at photos.',
  sum: 'It added the deductible instead of taking it off.',
};

/* The parts */

/** What can be followed through the system. */
export const INFOS = ['decision', 'amount', ...FIELDS] as const;
export type Info = (typeof INFOS)[number];
export const isField = (info: Info): info is Field => info !== 'decision' && info !== 'amount';
export const infoNames: Readonly<Record<Info, string>> = { decision: 'The decision', amount: 'The amount', account: 'Account number', repeat: 'Second-visit mark', repair: 'Last repair', parts: 'Parts replaced', contact: 'Last contact' };
/** A lookup is no part of the way of a claim. It stands beside it. */
export type Tile = Part | 'lookup';
export const partInfo: Readonly<Record<Tile, readonly [name: string, kind: string]>> = {
  sorter: ['Sorts easy from odd', 'one model call'],
  splitter: ['Splits the work', 'one model call'],
  history: ['Reads the history', 'agent'],
  contract: ['Reads the contract', 'agent'],
  joiner: ['Puts both together', 'one model call'],
  sum: ['Works out the amount', 'one model call'],
  writer: ['Writes the letter', 'one model call'],
  agent: ['One agent', 'agent'],
  steps: ['Fixed steps', 'code, one model call'],
  reviewer: ['Reviews', 'one model call'],
  rule: ['Adds the sum up again', 'plain code'],
  again: ['Writes it again', 'one model call'],
  lookup: ['Looks fields up', 'plain code'],
};
export const paperNames: Readonly<Record<Paper, string>> = {
  claim: 'The customer’s message', contract: 'The contract', letters: 'Letters added later', history: 'Old claims and repairs', findings: 'What the others found', letter: 'The finished letter', folder: 'The folder', numbers: 'The numbers', objection: 'What the reviewer did not like',
};
/** What a part does with the thing that the player follows. Null when it never meets it. */
export function touchText(part: Tile, info: Info, checksFolder: boolean, keep: readonly Field[]): string | null {
  if (isField(info)) return part === 'history' || (part === 'lookup' && keep.includes(info)) ? 'Writes it' : null;
  const review = checksFolder ? 'Looks it up again' : 'Sees it only in the letter';
  const does: Partial<Record<Tile, string>> = info === 'amount'
    ? { sum: 'Works it out', writer: 'Puts it in the letter', reviewer: review, agent: 'Works it out', steps: 'Works it out', rule: 'Adds it up again', again: 'Corrects it' }
    : { history: 'Finds old repairs', contract: 'Finds the clause', joiner: 'Settles it', writer: 'Tells the customer', reviewer: review, agent: 'Decides', steps: 'Decides', again: 'Corrects it' };
  return does[part] ?? null;
}
/** What a part said about this claim. */
export function saidText(part: Tile, { claim }: Pick<Opened, 'claim'>, { how, wrong, caught, needless }: Outcome, amount: number): string {
  const first = decisionText(claim, amount, wrong ?? caught);
  switch (part) {
    case 'sorter': return claim.odd && !claim.plain ? '“Odd. Look closer.”' : '“Easy.”';
    case 'splitter': return '“Read the history. Read the contract. Then work out the amount.” It says the same for every claim.';
    case 'history': {
      const found = claim.old ? '“The same part was replaced in March.”' : claim.clue ? (how === 'once' ? '“Nothing about this part.” Nobody told it to look for the yearly service.' : '“The last yearly service was skipped.”') : '“Nothing here changes the decision.”';
      return `${found} It also copies five fields into the record: account number, second-visit mark, last repair, parts replaced, last contact.`;
    }
    case 'contract': return claim.letter ? '“The contract excludes it, but the letter of 2024 covers it.”' : claim.clue ? '“Covered, if the yearly service was done.”' : '“Covered.”';
    case 'joiner': return claim.old ? '“The history decides.”' : '“They agree.”';
    case 'sum': return (wrong ?? caught) === 'sum' ? `“${dollars(amount)} and the deductible of ${dollars(DEDUCTIBLE)} make ${dollars(amount + DEDUCTIBLE)}.”` : refused(claim) && !claim.photo && (wrong ?? caught) === null ? '“Nothing to pay.”' : `“${dollars(amount)}, the deductible is already off.”`;
    case 'writer': case 'agent': case 'steps': return `A polite letter. ${first}.`;
    case 'reviewer': return caught ? '“This is wrong. Do it again.”' : needless ? '“Please make this warmer.” The decision was right.' : wrong ? '“Clear and polite.” The decision was wrong.' : '“Good.”';
    case 'rule': return caught ? `The sum was wrong. Corrected: ${decisionText(claim, amount, null)}.` : 'The sum is right.';
    case 'again': return `${decisionText(claim, amount, null)}.`;
    case 'lookup': return 'It copies the fields that you kept. No model reads anything.';
  }
}
export const cutText = (pages: number) => `It can hold ${HOLDS} pages at once, and this folder has ${pages}. The oldest ones fell out.`;

/* Who reads it */

export const personInfo: Readonly<Record<Person, { readonly name: string; readonly role: string; readonly job: string; readonly asks: string }>> = {
  linda: { name: 'Linda', role: 'accounting', job: 'monday-file', asks: 'Watch her Monday morning' },
  doug: { name: 'Doug', role: 'claims desk', job: 'desk-list', asks: 'Watch his morning at the desk' },
};
const hands: Readonly<Record<Field, Readonly<Record<Hands, string>>>> = {
  account: {
    uses: 'She copies the account number of each line into the payment program. It takes nothing without one.',
    passes: 'The account number is on her screen. She pays from the bank file, which has its own, and scrolls on.',
  },
  parts: {
    uses: 'She filters by the parts replaced and sends the list to the makers. “They pay us back for what was broken from the start.”',
    passes: 'She widens the column with the parts replaced, reads two lines, and makes it narrow again.',
  },
  repeat: {
    uses: 'He sorts by the second-visit mark and calls the marked ones first, before he has taken his coat off.',
    passes: 'The second-visit mark is in red. He says that he has stopped seeing it.',
  },
  repair: {
    uses: 'He checks each date of the last repair. Under thirty days, and he sends the job back to the repair company.',
    passes: 'He points at the last repair. “Somebody asked for that once.” He does not remember who.',
  },
  contact: {
    uses: 'He looks for a last contact older than ten days and calls those people. “After fourteen we pay a fine.”',
    passes: 'He clicks on the last contact by mistake, and closes it.',
  },
};
export const handsText = (field: Field, does: Hands) => hands[field][does];

/* The version */

export const howInfo: Readonly<Record<How, readonly [name: string, note: string]>> = {
  turn: ['Specialists, one after the other', 'The second one knows what the first found.'],
  once: ['Specialists at the same time', 'Faster. Neither hears what the other finds.'],
  one: ['One agent does it all', `It reads, decides and writes. It holds ${HOLDS} pages.`],
  fixed: ['Fixed steps', 'Code and one model call. No history, no letters added later.'],
};
export const routeInfo = ['Easy claims take fixed steps', 'One call sorts them first.'] as const;
export const checkInfo: Readonly<Record<Check, readonly [name: string, note: string]>> = {
  reviewer: ['The reviewer', 'The model that is there today.'],
  rule: ['A rule for the sum', 'Plain code adds it up again.'],
  none: ['Nobody', 'The letter leaves as it is.'],
};
export const hoursText = (built: boolean, hours: number) => (built ? 'Already built.' : `${hours} h`);
/** What the button for a way to share the work says about its price. The sorter needs the fixed steps too. */
export const routeHours = (built: readonly string[]) => (built.includes('route') ? 0 : PRICE.route) + (built.includes('fixed') ? 0 : PRICE.fixed);
export const sameText = (same: number) => (same === CLAIMS ? `All ${CLAIMS} decisions are the same as today.` : `${same} of ${CLAIMS} decisions are the same as today.`);
export const versionText = ({ how, route, check, keep }: Version): readonly string[] => [
  howInfo[how][0], ...(route ? [routeInfo[0]] : []), check === 'reviewer' ? 'The reviewer stays' : check === 'rule' ? 'A rule adds the sum up again' : 'Nobody checks',
  ...keep.map((field) => `A lookup writes: ${infoNames[field]}`),
];

/* The release */

export const shareInfo = { 100: ['100 claims', 'The old system does the rest. You pay for both.'], 500: [`All ${WEEK} claims`, 'The old system is switched off.'] } as const;
export const backInfo: Readonly<Record<Back, readonly [name: string, note: string]>> = {
  missed: ['Somebody is missing something', 'Linda and Doug can stop it on the first morning.'],
  wrong: ['It decides wrong more often, by over a fifth', 'Doug’s desk has counted after four weeks.'],
  never: ['Never', 'It has been tested.'],
};
export function refusalText(refusal: Refusal, doing: Step['do']): string {
  switch (refusal) {
    case 'time': return 'You do not have that many hours left.';
    case 'done': return doing === 'build' ? 'This is the version that you have.' : 'You have seen that already.';
    case 'log': return 'Look first who reads the fields.';
    case 'guess': return 'Say how sure you are.';
    case 'unknown': return 'That is not possible here.';
    case 'over': return 'This work is over.';
  }
}

/* The end */

/** How a missing field shows on the first morning. */
const gaps: Readonly<Record<Field, string>> = {
  account: 'Linda opens her file. The payments have no account number.',
  parts: 'Linda filters by the parts replaced. The list is empty.',
  repeat: 'Doug opens his list. Nobody is marked for a second visit, and the angry ones call him first.',
  repair: 'Doug opens his list. The dates of the last repair are gone, and he sends nothing back.',
  contact: 'Doug opens his list. He cannot see who has been waiting for ten days.',
};
const jobs: Readonly<Record<Field, string>> = {
  account: 'It copied the account number onto every claim. Linda pays with it.',
  parts: 'It wrote down the parts replaced. Linda gets money back from the makers with it.',
  repeat: 'It marked every second visit. Doug starts his morning with it.',
  repair: 'It copied the date of the last repair. Doug sends jobs back to the repair companies with it.',
  contact: 'It copied the last contact. Doug calls those who have waited too long.',
};
const isToday = (version: Version) => sameVersion(version, TODAY);
export function headText({ month }: Ending, version: Version): string {
  if (isToday(version)) return 'Nothing changed';
  return month.stopped ? 'Back to the old system' : month.gaps.length ? 'It runs, and others pay for it' : 'It runs';
}
export function karenEnds(end: Ending, version: Version): string {
  const { month, held } = end;
  if (isToday(version)) return '“So the bill stays. Then tell me at least what I am paying for.”';
  if (month.stopped === 'missed') return '“Better on the first morning than in June. When do we try again?”';
  if (month.stopped === 'wrong') return '“Four weeks of wrong letters. Who calls these people?”';
  if (month.gaps.length) return month.gaps[0]!.who === 'linda' ? '“Accounting does not speak to me any more.”' : '“Doug wants to know who decided this.”';
  if (!held) return '“We save on the machine and pay it out in mistakes.”';
  return month.saved > 2500 ? '“That was all? Why did nobody dare?”' : month.saved > 0 ? '“It is cheaper. I had hoped for more.”' : '“It costs more than before. Tell me again what I bought.”';
}
/** The first month, in the order in which people notice things. */
export function monthRows({ month }: Ending, version: Version): readonly (readonly [when: string, what: string])[] {
  if (isToday(version)) return [];
  const { gaps: missing, stopped, hours, claims, wrong, usual } = month;
  const work = `${Math.max(1, Math.round(hours))} h`;
  const rows: (readonly [string, string])[] = missing.length ? missing.map(({ field }) => ['First morning', gaps[field]] as const) : [['First morning', 'Linda and Doug open their files as always. Nothing is missing.']];
  if (stopped === 'missed') return [...rows, ['By nine', `They stop it, as you had agreed, and the old system runs again. Somebody fills in the gaps by hand: ${work}.`]];
  if (missing.length) rows.push(['Week 3', `They did not know whom to call, so they filled in the gaps by hand: ${work}. Now they have found you.`]);
  rows.push(['Week 4', `Doug’s desk has counted ${claims.toLocaleString('en-US')} claims: ${wrong.toLocaleString('en-US')} wrong. The old system would have had ${usual.toLocaleString('en-US')}.`]);
  if (stopped === 'wrong') rows.push(['Week 4', 'That is more than you had agreed on, so the old system runs again.']);
  return rows;
}
export const gapsText = ({ month }: Ending) => {
  const count = month.gaps.reduce((sum, one) => sum + one.claims, 0);
  return count === 0 ? 'No gaps' : count === 1 ? '1 gap' : `${count.toLocaleString('en-US')} gaps`;
};
/** What the dear part did for others, and what the player knew about it. Only things that the rules have counted. */
export function lessonsOf(end: Ending, version: Version): readonly string[] {
  const { needed, glanced, unseen, unasked, spare, month } = end;
  const all = needed.map((field) => jobs[field]);
  if (!needed.length) all.push(glanced.length ? 'Nothing that anybody still uses. Some fields were opened out of habit.' : 'Nothing. No one outside opened any of the five fields.');
  if (isToday(version)) { all.push('It still does all of that, because you left it as it was.'); return all; }
  if (unseen.length) all.push('The access log names the reader of every field. You did not open it.');
  if (unasked.length) all.push('You saw the name in the log, and did not go to see what they do with it.');
  if (month.gaps.some(({ field }) => !unseen.includes(field) && !unasked.includes(field))) all.push('You had seen them use it, and left it out.');
  if (needed.length) all.push('The forty old claims could not show this. They compare decisions, and no decision depends on these fields.');
  if (!needed.length) all.push('This time nobody was hurt by what you took out. The forty claims could not have told you that.');
  if (spare.length) all.push('You also keep something that nobody uses. Somebody has to look after that lookup from now on.');
  return all;
}
/** Where this version is better or worse at deciding, and why. */
export function decidingOf({ before, after }: Ending): readonly string[] {
  const all: string[] = [];
  const count = (of: Ending['after'], why: Wrong) => of.outcomes.filter(({ wrong }) => wrong === why).length;
  for (const why of ['letter', 'old', 'clue', 'sum'] as const) if (count(after, why) > count(before, why)) all.push(wrongText[why]);
  if (after.outcomes.some(({ how, wrong, stops }) => how === 'one' && wrong === 'old' && stops.some(({ got }) => got.includes('folder')))) all.push('The reviewer got only the pages that the agent had kept, so it missed the same thing.');
  if (after.wrong < before.wrong) all.push('Some letters that were wrong before are right now.');
  return all;
}

export const summitTerms = [
  ['Agent', 'A model that decides by itself what to look at next, until it is done. Six parts are not six agents: some only do one step.'],
  ['Context', 'What a model can hold at once. When a folder is longer, something is left out, and the model does not tell you.'],
  ['Replay', 'You send old cases through a new version and compare. It shows whether decisions change, not who else uses what the system writes.'],
  ['Undocumented dependency', 'Somebody relies on something that nobody ever promised them. It is in no contract, but often in an access log.'],
  ['Rollback', 'Going back to the old version. It only helps when somebody notices in time and may say stop.'],
] as const;
