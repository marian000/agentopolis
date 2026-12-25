import {
  ASK_MINUTES, isSecondHere, MAX_WRONG, nextVersion, partHours, SAFE_RIGHT, SLIP, SOON_HOURS, SOON_RIGHT, START, trace, WEEKS_BROKEN, WEEKS_KEPT, WRONG_MINUTES,
  type End, type Job, type Part, type Promise, type Result, type RuleId, type Trace, type Version,
} from '../sim/part';
import type { Request } from '../sim/part-catalog';
import type { Story } from './frank-stories';

/** The wrong part: who says what, and what every step of the system did. All shops, parts and prices are invented. */

/** The request with which it starts. */
export const PADS = 'Rear pads, Trail 4, 2021';

export const endNames: Readonly<Record<End, string>> = { right: 'Right', wrong: 'Wrong part', ask: 'Asks Nora' };

/* One request, stop by stop. */

export const STOPS = ['search', 'rerank', 'pages', 'model', 'check', 'nora'] as const;
export type Stop = (typeof STOPS)[number];
export const stopNames: Readonly<Record<Stop, string>> = { search: 'Search', rerank: 'Reranker', pages: 'Pages sent', model: 'Model', check: 'Check', nora: 'Nora' };

/** What every stop did with one request. */
export function stopTexts(request: Request, version: Version, isSecond: boolean): Readonly<Record<Stop, string>> {
  const one = trace(request, version, isSecond);
  const { why, found, place, ranked, sent, taken, check, end, isOld } = one;
  const { rerank, pages } = isOld ? START : version;
  const none = why === 'words' || why === 'owners';
  return {
    search: {
      code: 'Finds the exact number.', owners: 'Two parts have this number.', words: 'Looks only for numbers. There is none here.', open: 'Several pages fit equally well.',
      gap: `The nearest page is at place ${place}. One detail is missing on it.`,
      fits: place === 1 ? 'The right page is at place 1.' : `The right page is at place ${place}. Place 1: ${found[0]?.name}.`,
    }[why],
    rerank: !rerank ? 'Not built in.' : none ? 'Nothing to sort.' : why === 'code' ? 'One page, nothing to sort.' : why === 'open' ? 'No page fits better than the others.'
      : ranked === place ? `Reads ${found.length} pages. That page stays at place ${place}.`
      : ranked < place ? `Reads ${found.length} pages. Moves the right one from place ${place} to ${ranked}.`
      : `“${request.word}” stands on other pages. Moves the right one from place ${place} to ${ranked}.`,
    pages: none ? 'Nothing to send.' : why === 'code' ? 'Sends the right page.' : `${pages > 1 ? `Sends up to ${pages} pages.` : 'Sends page 1 only.'}${why === 'fits' ? (sent ? ' The right one is there.' : ' The right one stays behind.') : ''}`,
    model: why === 'words' ? 'Has no page to read.' : why === 'owners' ? 'Cannot choose between them.' : why === 'open' ? 'Sees that the request leaves it open.' : why === 'code' ? 'Reads the right page.' : modelText(one),
    check: { none: 'Not built in.', nothing: 'Nothing to compare.', agrees: 'Page and request agree.', stops: 'Page and request do not agree. Stops it.', blind: 'The page does not say it, so there is nothing to compare. Lets it through.' }[check],
    nora: end === 'right' ? 'Gets the right part.' : end === 'ask' ? (request.busy ? `Gets a question in the middle of a repair, ${ASK_MINUTES} min.` : `Gets a question, ${ASK_MINUTES} min.`) : why === 'gap' ? 'Gets it, and the label on the part says something else.' : `Gets the wrong one: ${taken!.name}.`,
  };
}
function modelText({ why, taken, ranked, sent, found, place }: Trace): string {
  if (!taken) return 'Says that a detail is missing.';
  if (why === 'gap') return `Sounds sure and guesses: ${taken.name}.`;
  if (sent && taken === found[place - 1]) return ranked === 1 ? 'Takes the right page.' : `Compares the pages and picks number ${ranked}.`;
  return sent ? `Believes the first page: ${taken.name}.` : `Never sees the right page. Takes the first: ${taken.name}.`;
}

/** How a request ends now, compared with the version that runs at Nora's. */
export type Change = 'better' | 'worse' | 'same';
const rank: Readonly<Record<End, number>> = { wrong: 0, ask: 1, right: 2 };
export const changeOf = (before: End, after: End): Change => (rank[after] > rank[before] ? 'better' : rank[after] < rank[before] ? 'worse' : 'same');

/* The bench. */

export interface BenchRow {
  readonly part: Part;
  readonly name: string;
  readonly without: string;
  readonly withIt: string;
  readonly change: (version: Version, isOn: boolean) => Version;
}
export const benchRows: readonly BenchRow[] = [
  { part: 'code', name: 'Search', without: 'Numbers and meaning', withIt: 'Numbers only', change: (version, isOn) => ({ ...version, search: isOn ? 'code' : 'both' }) },
  { part: 'rerank', name: 'Reranker', without: 'Without', withIt: 'Built in', change: (version, rerank) => ({ ...version, rerank }) },
  { part: 'pages', name: 'Pages sent', without: 'Page 1', withIt: 'Pages 1 to 4', change: (version, isOn) => ({ ...version, pages: isOn ? 4 : 1 }) },
  { part: 'large', name: 'Model', without: 'Small', withIt: 'Large', change: (version, large) => ({ ...version, large }) },
  { part: 'check', name: 'Check', without: 'Without', withIt: 'Compares details', change: (version, check) => ({ ...version, check }) },
  { part: 'split', name: 'New version for', without: 'Every request', withIt: 'Not for electrical', change: (version, split) => ({ ...version, split }) },
];
export const extraHours = (part: Part) => `${partHours[part]} h`;

/** A version in words. */
export function versionText({ search, pages, rerank, large, check, split }: Version): readonly string[] {
  return [
    ...(search === 'code' ? ['Numbers only, so no model reads anything'] : ['Numbers and meaning', ...(rerank ? ['A reranker'] : []), pages > 1 ? 'Up to 4 pages' : '1 page', large ? 'The large model' : 'The small model']),
    ...(check ? ['A check of the details'] : []),
    ...(split ? ['The first version for electrical parts'] : []),
  ];
}

/* The promise. */

export const promiseInfo: Readonly<Record<Promise, { readonly name: string; readonly note: string }>> = {
  safe: { name: 'No wrong part', note: `At least ${SAFE_RIGHT} of 12 right, and no wrong part` },
  quiet: { name: 'Nora repairs in peace', note: `No question during a repair, and at most ${MAX_WRONG} wrong part` },
  soon: { name: 'Ready tomorrow', note: `At most ${SOON_HOURS} hours before the launch, at least ${SOON_RIGHT} of 12 right, at most ${MAX_WRONG} wrong part` },
};
export const ruleNames: Readonly<Record<RuleId, string>> = {
  right: `At least ${SAFE_RIGHT} of 12 right`, none: 'No wrong part', peace: 'No question during a repair', few: `At most ${MAX_WRONG} wrong part`, soon: `At most ${SOON_HOURS} hours before the launch`, some: `At least ${SOON_RIGHT} of 12 right`,
};

/** Three pages of the new catalog, for each season. The player reads them before the promise. */
export const letters: readonly (readonly { readonly page: string; readonly note: string }[])[] = [
  [
    { page: 'Rear lamp, hub dynamo', note: 'Your first supplier has rear lamps too, for batteries.' },
    { page: 'Winter tire, 7 kinds', note: 'Seven pages with nearly the same words.' },
    { page: 'Charger', note: 'The page does not say how many volts.' },
  ],
  [
    { page: 'Rear lamp, hub dynamo', note: 'Your first supplier has rear lamps too, for batteries.' },
    { page: 'Winter tire, 7 kinds', note: 'Seven pages with nearly the same words.' },
    { page: 'Hook, number 900', note: 'Your first supplier uses 900 for a washer.' },
  ],
  [
    { page: 'All 50 parts with a number', note: 'Every number starts with VF. Nearly every one.' },
    { page: 'Hook, number 900', note: 'Your first supplier uses 900 for a washer.' },
    { page: 'Charger', note: 'The page does not say how many volts.' },
  ],
];
/** Who comes to the shop, said on the first morning. */
export const crowd: readonly string[] = [
  'My mechanics type numbers, my customers type what they see.',
  'It is spring. People come in and say things in their own words.',
  'My mechanics order most of it. They know the numbers by heart.',
];

/* The end. */

/** More questions than this, and Nora does most of it alone. */
const MANY_QUESTIONS = 6;
export function partStory(job: Job, { launch, second, renews }: Result): Story & { readonly says: string; readonly think: string } {
  const { promise } = job;
  const { wrong, ask } = second.count;
  const missed = second.rules.filter(({ isKept }) => !isKept).map(({ id }) => id);
  // A wrong part hurts more than a question.
  const broken = missed.find((id) => id === 'none' || id === 'few') ?? missed[0];
  const oldKept = launch.isKept;
  if (renews) {
    return {
      tone: 'good', title: 'Nora goes on with you',
      says: wrong ? 'One part came back. The rest is what you promised.' : 'Two suppliers, and it still does what you promised.',
      text: oldKept ? 'You kept your promise twice, also with a catalog that nobody knew.' : 'The first weeks went wrong. Then you repaired it, and Nora saw that.',
      think: promise === 'soon' && second.count.right <= 4 ? 'You kept your word, and still Nora does most of it alone. Which promise would have been worth more to her?' : 'Which part of your system did nothing for this promise? What would you leave out next time?',
    };
  }
  switch (broken) {
    case 'none':
    case 'few':
      return {
        tone: 'bad', title: 'Nora stops after this', says: oldKept ? 'It was good in the first weeks. Then the wrong parts came back.' : 'I send parts back every week. I can do that without you.',
        text: `${wrong === 1 ? '1 wrong part' : `${wrong} wrong parts`} in twelve requests, with two suppliers.`,
        think: 'Open a wrong one. At which stop could the system have known that something is not right?',
      };
    case 'right':
    case 'some':
      return {
        tone: 'bad', title: 'Nora stops after this', says: ask > MANY_QUESTIONS ? 'Nothing wrong arrives. But it asks me nearly everything.' : 'Nothing wrong arrives. But it asks me too often.',
        text: `Only ${second.count.right} of 12 were right, and you promised ${broken === 'some' ? SOON_RIGHT : SAFE_RIGHT}.`,
        think: 'Open one that ended as a question. Did the model fail, or did the right page never reach it?',
      };
    case 'peace':
      return {
        tone: 'bad', title: 'Nora stops after this', says: 'My hands are full of oil, and it asks me about brake pads.',
        text: `Questions in the middle of a repair: ${second.count.busy}. You promised none.`,
        think: 'Which requests come in while Nora repairs? What do they have in common?',
      };
    default:
      return {
        tone: 'bad', title: 'Nora stops after this', says: 'You said tomorrow. I waited all week.',
        text: `You worked ${job.before} hours before the launch, and promised at most ${SOON_HOURS}.`,
        think: 'When did you know that it would take longer? What would Nora have said if you had told her then?',
      };
  }
}

/** The new tests, said with the version that would open next. */
export const testsText = (job: Job, tests: readonly Request[]) => {
  const wrong = tests.filter((request) => trace(request, nextVersion(job), isSecondHere(job)).end === 'wrong').length;
  return wrong ? `${wrong} of ${tests.length} would send a wrong part.` : 'None of them would send a wrong part. These are few tests, so something can still hide.';
};

export const partSimplified =
  `Real catalogs have thousands of pages, and twelve requests are too few to be sure of anything. Here the search by meaning always finds the right kind of part, and puts the page that sells best first. A real one can miss the whole kind. The reranker counts equal words and details, and a word weighs more. Real ones learn what to prefer, and can be wrong for reasons that are harder to see. The small model believes the first page, and the large one guesses when a detail is missing. That is how the two models in this game behave: a larger model does not have to guess more. A question takes Nora ${ASK_MINUTES} minutes and a wrong part ${WRONG_MINUTES}. A kept promise pays ${WEEKS_KEPT} weeks, a broken one ${WEEKS_BROKEN}, and a wrong part costs $${SLIP} a week.`;
