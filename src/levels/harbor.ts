import {
  DRAWS, FACTS, KINDS, RANGE, WORTH, type Ending, type Fact, type Firm, type Kind, type Limits, type PerKind, type Reading, type Refusal, type Seen, type Story, type Tilt, type Verdict, type Work,
} from '../sim/harbor';

/**
 * The texts of Harbor Appliances. No text says what spoils a plan: the plan page only counts who stands on which side,
 * and what a thing does is told only after somebody has asked about it.
 */

export type Page = 'past' | 'plan';
export const teamNames = ['North', 'East', 'South', 'West'] as const;
export const peopleNames: readonly (readonly string[])[] = [
  ['Ava', 'Ben', 'Cora', 'Dan', 'Ella', 'Finn'], ['Gus', 'Hana', 'Ian', 'Jade', 'Kurt', 'Lena'], ['Milo', 'Mia', 'Omar', 'Pia', 'Rosa', 'Seth'], ['Tara', 'Uma', 'Vera', 'Wes', 'Yara', 'Zoe'],
];
export const kindNames: PerKind<string> = { parts: 'Spare parts', claims: 'Complaints' };
export const kindNotes: PerKind<string> = { parts: 'Which part, which price, when does it come?', claims: 'It broke again. Who pays?' };
export const minutes = (value: number) => `${value.toFixed(1)} min`;
export const signed = (value: number) => (Math.abs(value) < 0.05 ? '0' : `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(1)}`);
export const count = (value: number) => value.toLocaleString('en-US');
export const hours = (value: number) => `${value < 0 ? '−' : ''}${count(Math.abs(value))} h`;
const hundred = (value: number) => Math.round(100 * value);

/* The old figures */

export const pastText: Readonly<Record<Story, string>> = {
  slower: 'Both kinds got slower. The average fell because many more people write about spare parts: 65 of 100 replies, after a recall. In September it was 20.',
  faster: 'Both kinds got faster, so it is not only that the work has changed.',
  split: 'Replies about spare parts got faster, and complaints got slower. Many more people write about spare parts too: 60 of 100 replies. In September it was 35.',
};
export const danaAsks: Readonly<Record<Story, string>> = { slower: '“Good. Then I switch it off?”', faster: '“Good. Then I sign?”', split: '“Good. Then I keep it for spare parts only?”' };

/* Questions */

export const factInfo: Readonly<Record<Fact, { readonly who: string; readonly asks: string }>> = {
  drafts: { who: 'Nell, complaints', asks: 'What do you do with a good draft?' },
  habit: { who: 'Hugo, who had no access for a week in November', asks: 'How did you write without it?' },
  queue: { who: 'The queue', asks: 'What gets answered first?' },
  teams: { who: 'Luis, floor lead', asks: 'Does a team have something of its own in these two weeks?' },
  weeks: { who: 'The calendar', asks: 'Is the second week like the first?' },
};
/** What the player hears. Only for a fact that was asked, or after the end. */
export function foundText(fact: Fact, { asked, odd, week }: Pick<Seen, 'asked' | 'odd' | 'week'>): string {
  const yes = asked[fact] === 'yes';
  if (fact === 'drafts') return yes ? '“I pass it on to my team the same day, and they all use it. New ones come every day, and the old ones go stale.”' : '“I send it. Nobody passes on drafts.”';
  if (fact === 'habit') return yes ? '“For days I still wrote the way it does. In the second week that was gone.”' : '“As before. I noticed the difference from the first hour.”';
  if (fact === 'queue') return yes ? 'A reply with a draft is finished first. The others in the same team wait, and customers who wait call and ask.' : 'Every team answers by date, with or without a draft.';
  if (fact === 'teams') return !odd ? '“No. All four do the same work under the same conditions.”' : odd.second ? `“${teamNames[odd.team]} gets new software in the second week. Everything takes longer there, with or without the assistant.”` : `“The lead of ${teamNames[odd.team]} has left. Everything takes longer there in both weeks, with or without the assistant.”`;
  return week === 0 ? 'Yes. No holiday, no sale, no new prices.' : week > 0 ? 'No. New prices begin on the second Monday, and every reply takes longer.' : 'No. A sale ends on the first Friday, and after it every reply is quicker.';
}
/** How strong it was in other firms. */
export function elsewhereText(fact: Fact): string {
  const [low, high] = RANGE[fact];
  return fact === 'drafts' ? `In other firms ${hundred(low)} to ${hundred(high)} of 100 replies without access began with such a draft.`
    : fact === 'habit' ? `In other firms ${hundred(low)} to ${hundred(high)} of 100 replies in the first week were still written that way.`
      : `In other firms that made ${low.toFixed(1)} to ${high.toFixed(1)} minutes a reply.`;
}
export const lettersText = (letters: number) => `Its templates from the autumn stay in use. Each month ${letters} letters promise three years of warranty. Since November it is two.`;
export const copiedText = (copied: number) => `You counted: ${hundred(copied)} of 100 replies without access begin with a draft that the assistant wrote.`;

/* The plan */

export const tiltNames: Readonly<Record<Tilt, string>> = { none: 'No gap', faster: 'A gap, as if it helped', slower: 'A gap, as if it slowed people down' };
export const tiltIn: Readonly<Record<Tilt, string>> = { none: 'no gap', faster: 'a gap, as if it helped', slower: 'a gap, as if it slowed people down' };

/* What the two weeks show */

export const verdictNames: Readonly<Record<Verdict, string>> = { more: 'It saves more than half a minute', less: 'It saves less than that', open: 'This cannot tell' };
export const danaLine: PerKind<Readonly<Record<Verdict, string>>> = {
  parts: { more: 'For spare parts it saves more than it costs.', less: 'For spare parts it does not earn its price.', open: 'For spare parts we cannot say yet.' },
  claims: { more: 'For complaints it saves more than it costs.', less: 'For complaints it does not earn its price.', open: 'For complaints we cannot say yet.' },
};
export function gapText(gap: number): string {
  const by = Math.abs(gap).toFixed(1);
  return Math.abs(gap) < 0.05 ? 'The people with it were just as fast.' : gap > 0 ? `The people with it were ${by} minutes faster.` : `The people with it were ${by} minutes slower.`;
}
export const chanceText = ({ doubt }: Limits) => `People, teams and replies differ anyway. Chance alone can move that by ${doubt.toFixed(1)} minutes either way.`;
export const addedText = ({ added: [low, high] }: Limits) => (Math.max(-low, high) < 0.05 ? 'From all that you know, nothing else has made this gap.' : `Something else may have made ${signed(low)} to ${signed(high)} minutes of it.`);
export function missingText({ missing: [low, high] }: Limits): string {
  if (hundred(high) < 1) return 'Nobody without it had help from it in another way.';
  const least = hundred(low), most = hundred(high);
  return least === most ? `People without it still had some of its help. That hides ${most}% of what it saves.` : `People without it may still have had some of its help. That hides ${least}% to ${most}% of what it saves.`;
}
const END = 6;
/** Near the price a rounded number could hide on which side of it the range ends. */
const limit = (value: number) => (value > END ? 'more than +6' : value < -END ? 'less than −6' : Math.abs(value - WORTH) >= 0.05 ? signed(value) : value > WORTH ? 'just over +0.5' : 'just under +0.5');
export const rangeText = ({ low, high }: Reading) => `A reply saves somewhere from ${limit(low)} to ${limit(high)} minutes.`;

/* The ending */

const each = (end: Ending) => KINDS.map((kind) => end.sentence[kind]);
export const headText = (end: Ending) => (each(end).includes('over') ? 'You said more than you saw' : each(end).includes('under') ? 'It showed more than you said' : 'You said as much as you saw');
export function danaEnds(end: Ending, { sent }: Work): string {
  if (each(end).includes('over')) return '“It sounded so sure. What do I tell the board when they ask how we know?”';
  if (each(end).includes('under')) return '“So we know nothing? The figures looked clearer than that.”';
  return KINDS.every((kind) => sent!.say[kind] === 'open') ? '“An honest answer. I still have to decide something.”' : '“I can repeat that sentence, and I know what it stands on.”';
}
export const sentenceNames: Readonly<Record<'fair' | 'over' | 'under', readonly [string, string]>> = {
  fair: ['It holds', 'No more and no less than the two weeks showed.'], over: ['Too much', 'You claimed what the two weeks did not show.'], under: ['Too little', 'The two weeks showed more than you said.'],
};
export const worstSentence = (end: Ending) => (['over', 'under', 'fair'] as const).find((one) => each(end).includes(one))!;
/** The kind about which the plan says less. */
export const hardest = ({ tells }: Ending): Kind => (tells.parts.right <= tells.claims.right ? 'parts' : 'claims');
/** From how many right fortnights on a plan is one that can tell. */
export const CAN_TELL = 0.8 * DRAWS;
/** Only what the rules have counted. */
export function lessonsOf(end: Ending): readonly string[] {
  const { right } = end.tells[hardest(end)], lessons: string[] = [];
  if (end.tilt !== 'none') lessons.push(`With this plan an assistant that does nothing would have shown ${tiltIn[end.tilt]}. Whatever you saw has that in it.`);
  else if (right >= CAN_TELL) lessons.push('With this plan an assistant that does nothing shows no gap, and nearly every other fortnight leads to the same answer. That is what a good comparison is.');
  if (right < CAN_TELL) lessons.push('In many other fortnights this plan would not have led to a true sentence. “We cannot say yet” is no failure then. It tells Dana that the decision is still a bet.');
  if (each(end).includes('over')) lessons.push('A sentence that says more than the figures can still come true. Then it was luck, and you cannot repeat it at the next client.');
  if (each(end).includes('under')) lessons.push('Being careful has a limit too. The range was on one side of the price, and Dana had to decide without knowing it.');
  lessons.push(end.year === end.best ? 'No other decision would have been better for the year.' : `The best decision would have brought ${count(end.best - end.year)} hours more in the year. A comparison makes a wrong decision rarer, not impossible.`);
  return lessons;
}
/** What was going on, and nobody had asked. */
export const missedOf = (firm: Firm, { asked }: Work): readonly Fact[] => FACTS.filter((fact) => firm[fact] && !asked.includes(fact));
export const tellsText = ({ right, wrong, open }: Ending['tells'][Kind]) => `Of 40 other fortnights, ${right} would have led you to a true sentence, ${open} to none and ${wrong} to a false one.`;
export const lostText = (lost: number) => (lost > 0 ? `Hours that the people without access worked longer, together: ${count(lost)}.` : lost < 0 ? `Hours by which the people without access were done earlier, together: ${count(-lost)}.` : 'Nothing that could be measured.');
export const refusalText = (refusal: Refusal): string => ({
  over: 'Dana already has your answer.', again: 'That is done already.', time: 'You have no hour left for that.', side: 'Nothing to compare yet. Both kinds of reply need people with it and people without it.',
  first: 'The two weeks have to pass first.', nothing: 'There is nothing to count here.',
})[refusal];

export const harborTerms: readonly (readonly [string, string])[] = [
  ['Counterfactual', 'What would have happened without the thing you ask about. Nobody can see it, so you need people who stand in for it.'],
  ['Control group', 'The people who work without it, so that there is something to compare with.'],
  ['Randomization', 'Lots decide who gets it. Then nobody picks the quick ones on purpose. By chance the two sides can still differ, less so with many people.'],
  ['Contamination', 'The people without it get some of it in another way.'],
  ['Confounding', 'Something else differs between the two sides too, and looks like the effect.'],
  ['Crossover', 'The same people work once with it and once without it.'],
];
