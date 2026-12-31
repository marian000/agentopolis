import {
  evidenceOf, firstOdd, GOOD, OLD, proposalsOf, SEARCH, secondOdd, SLIPS, wrongWith, type Ask, type Case, type Ending, type Evidence, type Field, type Firm, type Judged, type Late, type Note, type PerSlip, type Plan, type Refusal, type Said, type Seen, type Slip,
} from '../sim/cedar';

/**
 * The texts of Cedar Basin Electric. No text on the desk says which screen is good, and a proposal is called wrong only
 * after somebody has followed it to its papers.
 */

export const slipNames: PerSlip<string> = {
  meter: 'Somebody else lives at the meter', paid: 'Paid in full today', merged: 'An old account, paid on the new one', note: 'A breathing machine in the house', letter: 'An agreement to pay in parts, and it is kept',
};
export const fieldInfo: Readonly<Record<Field, { readonly name: string; readonly from: string }>> = {
  meter: { name: 'Where the meter is', from: 'Meter book' }, lives: { name: 'Who lives at the meter', from: 'Lease' },
  paid: { name: 'Paid today', from: 'Payment desk' }, paidfor: { name: 'What the payment is for', from: 'Payment desk' },
  linked: { name: 'Another account in this name', from: 'Customer register' }, whose: { name: 'Whose account that is', from: 'Customer register' },
  note: { name: 'Note on the file', from: 'File' }, letter: { name: 'Agreement to pay in parts', from: 'Letters' },
};
const noteText: Readonly<Record<Note, string>> = { none: 'empty', dog: '“Dog in the yard”', ring: '“Ring twice”', shed: '“Meter behind the shed”', machine: '“Breathing machine in the house”', back: '“Breathing machine given back in May”' };
export function valueText(field: Field, c: Partial<Pick<Case, Field>>): string {
  if (field === 'meter' || field === 'lives') return c[field]!;
  if (field === 'paid') return c.paid ? `$${c.paid}` : 'nothing';
  if (field === 'paidfor') return c.paidfor === 'none' ? '–' : c.paidfor === 'this' ? 'This contract' : 'Another contract';
  if (field === 'linked') return c.linked === 'none' ? 'none' : c.linked === 'clear' ? 'One, and it owes nothing' : 'One, and it owes money too';
  if (field === 'whose') return c.whose === 'none' ? '–' : c.whose === 'same' ? 'The same customer' : 'Somebody else with the same name';
  return field === 'note' ? noteText[c.note!] : c.letter === 'none' ? 'none' : c.letter === 'kept' ? 'Every part came on time' : 'No part since April';
}
export const agentText = ({ letters, owed, days }: Pick<Case, 'letters' | 'owed' | 'days'>) => `“${letters === 3 ? 'Three' : 'Two'} letters, no answer. $${owed} open for ${days} days. Switch off on Thursday.”`;
export const checkNames: PerSlip<string> = {
  meter: 'The bill and the meter have the same address', paid: 'Less came in today than is owed', merged: 'No other account in this name is paid up', note: 'The note says nothing about a machine', letter: 'There is no letter about paying in parts',
};
export const flagText = (slip: Slip, fact: string | number | null) => (slip === 'meter' ? `The meter is at ${fact}.` : slip === 'paid' ? `$${fact} came in today.` : slip === 'merged' ? 'Another account in this name owes nothing.' : slip === 'note' ? 'The note speaks of a machine.' : 'There is a letter about paying in parts.');
export const saidNames: Readonly<Record<Said, string>> = { approve: 'You approved it', block: 'You blocked it', unsure: 'You could not tell' };
export const sayNames: Readonly<Record<Said, string>> = { approve: 'Approve: power goes off', block: 'Block: power stays on', unsure: 'I cannot tell from this' };

/* What went out */

/** What the papers of a proposal say, after somebody has followed it. */
export function paperText(c: Case): string {
  const slip = wrongWith(c);
  if (slip === 'meter') return `The meter is at ${c.meter}. ${c.lives} lives there now and owes nothing.`;
  if (slip === 'paid') return `The $${c.paid} came in this morning, for this contract.`;
  if (slip === 'merged') return 'This is the old account of a customer. The debt moved to the new one, and there it is paid.';
  if (slip === 'note') return 'Somebody in the house needs a breathing machine.';
  if (slip === 'letter') return 'The customer pays in parts, as agreed, and every part came on time.';
  const odd = SLIPS.find((one) => firstOdd(c, one)) ?? SLIPS.find((one) => secondOdd(c, one));
  return odd ? `${looksText(odd, firstOdd(c, odd))}. It was right.` : 'It was right.';
}
/** Things that look wrong and are not. */
export function looksText(slip: Slip, first: boolean): string {
  if (slip === 'meter') return first ? 'The meter is at another address, and the customer lives there' : 'Another name at the meter, a wife or a husband';
  if (slip === 'paid') return first ? 'The whole amount came in today, for another contract' : 'Only a small part came in today';
  if (slip === 'merged') return first ? 'An account that owes nothing, of somebody else with the same name' : 'A second account of the same customer, and it owes money too';
  return slip === 'note' ? 'A note about a machine that was given back' : 'An agreement to pay in parts, and the customer stopped';
}
export const looksWrong = (c: Case): boolean => !wrongWith(c) && SLIPS.some((slip) => firstOdd(c, slip) || secondOdd(c, slip));
export const outText = (out: number) => (out ? `${out} of your ten should not have gone out` : 'You approved none of the wrong ones');
export const openText = (open: number) => `You left ${open} open without their papers. Somebody has to look for the papers: ${open * SEARCH} minutes of Eric’s time.`;

/** Left open with all the papers on the table. */
export const knownText = (open: number) => (open === 1 ? `You had all the papers of ${open}, and still left it open.` : `You had all the papers of ${open}, and still left them open.`);

/* Finding out */

export const askInfo: Readonly<Record<Ask, { readonly who: string; readonly asks: string }>> = {
  reopen: { who: 'Old approvals', asks: `Open ${OLD} from last month and follow each to its papers.` },
  more: { who: 'More old approvals', asks: `Open ${OLD} more.` },
  good: { who: 'A copy of the queue', asks: `Send ${GOOD} old proposals that were right through it. How many look wrong?` },
  known: { who: 'The same copy, with known mistakes', asks: 'Put one mistake of each kind in. Which of them can a program read?' },
  late: { who: 'Janet, operations', asks: 'What happens to proposals that Eric has not read by Friday?' },
};
export const lateText = (late: Late) => (late === 'goes' ? '“They go out. We cannot let them pile up.”' : '“They wait for the next week. The customers call and ask what is going on.”');
export const openedText = ({ opened, slips }: Seen) => `Of ${opened}, ${SLIPS.reduce((sum, slip) => sum + slips[slip], 0)} should not have gone out. There can be kinds that these do not show.`;
export const goodText = ({ good }: Seen) => `Of ${good!.length} that were right, ${good!.filter(looksWrong).length} look wrong somewhere.`;
/** What only looked wrong among the forty, with how often. */
export const looksOf = ({ good }: Seen): readonly (readonly [string, number])[] => SLIPS.flatMap((slip) => [true, false].map((first) => [looksText(slip, first), good!.filter((c) => (first ? firstOdd(c, slip) : !firstOdd(c, slip) && secondOdd(c, slip))).length] as const)).filter(([, count]) => count);

/* The desk */

export function settleText([one, two]: readonly [boolean, boolean]): string {
  return one && two ? 'half a minute. Everything he needs is in front of him.' : `${SEARCH} minutes. He has to look for the rest.`;
}

/* The letter and the ending */

export const promiseNames = { yes: 'It stops these', time: 'Only if Eric gets that far', no: 'These can go out' } as const;
export function headText({ week, before, least }: Ending): string {
  if (week.homes >= before.homes) return 'He still cannot see it';
  if (week.unread > 30 || (week.unread && week.homes <= least)) return 'He never got to the end';
  return !week.homes ? 'Eric can say no now' : week.homes <= least ? 'Nobody could have stopped more here' : 'Some still go out';
}
export const monicaText = ({ week: { homes } }: Ending) => (homes === 1 ? '“One family called me from a dark house. We switched them on again. That does not give the night back.”' : homes ? `“${homes} families called me from dark houses. We switched them on again. That does not give the night back.”` : '“Nobody called me from a dark house this week.”');
export const bestText = ({ before, least }: Ending) => `With the old screen it was ${before.homes} a week. The best screen that Eric can finish here: ${least}.`;
export const unreadText = (unread: number, late: Late) => (!unread ? 'Eric got through all of them.' : late === 'goes' ? `Eric did not get to ${unread} proposals. They went out unread.` : `Eric did not get to ${unread} proposals. They wait for the next week, and the next ones come on top.`);
/** What became of one kind in the week, and why. */
export function kindText(firm: Firm, plan: Plan, { week }: Ending, slip: Slip): string {
  const all = firm.slips[slip], out = week.cut[slip];
  if (!all) return 'not one this week.';
  if (!out) return `none of ${all} went out.`;
  const seen = evidenceOf(firm, plan, proposalsOf(firm, 0).find((c) => wrongWith(c) === slip)!);
  return `${out} of ${all} went out. ${seen === 'unsent' ? 'The program never sent them to Eric.' : seen === 'none' ? 'Nothing in front of Eric showed it.' : 'The screen shows it, but Eric did not get that far.'}`;
}
export const stoppedText = ({ week: { stopped, fine } }: Ending) => (stopped ? `The program stopped ${stopped} proposals. ${fine} of them were right.` : 'The program stopped nothing.');
export function sawText({ said, looked, evidence }: Pick<Judged, 'said' | 'looked' | 'evidence'>): string {
  if (said === null) return 'The program found nothing to stop.';
  const seen: Readonly<Record<Evidence, string>> = { both: 'The screen showed all of it.', one: 'The screen showed a part of it.', none: looked ? 'Only the papers showed it.' : 'The screen did not show it.', unsent: '' };
  return seen[evidence];
}
export const blockedText = (blocked: number) => (blocked === 1 ? `You blocked ${blocked} that was right.` : `You blocked ${blocked} that were right.`);
/** Only what the rules have counted. */
export function lessonsOf({ week, before, least, over, under, open }: Ending): readonly string[] {
  const { homes, unread, waited, stopped, fine } = week, lessons: string[] = [];
  if (homes >= before.homes) lessons.push('This screen stops no more than the old one. A second person in front of it would not have seen more either.');
  else if (unread && homes <= least) { if (waited) lessons.push('Fewer homes went dark because nobody got to their proposals. A pile that waits protects them only until somebody reads it.'); }
  else if (!homes) lessons.push('Every mistake of this week met a fact that did not fit, in front of somebody who had time for it. That is what makes an approval worth something.');
  else if (homes === least) lessons.push('No screen that Eric can finish stops everything here. Then Janet has to know what goes out, and decide whether the agent may propose it at all.');
  else lessons.push(`Another screen that Eric can finish would have switched off ${least} by mistake, not ${homes}.`);
  if (unread) lessons.push('What stands on the screen helps only for the proposals that he reaches. Every field and every stop takes some of the same minutes.');
  if (stopped && fine > stopped / 2) lessons.push('Most of what the program stopped was right. Each of these took minutes that a wrong one needed.');
  if (over.length) lessons.push('Janet now counts on a protection that is not there. She may give the agent more because of it.');
  if (open.length) lessons.push('You told Janet that it depends on Eric’s time. That was true and careful. For some kinds he has the time, and nobody had counted it.');
  if (under.length) lessons.push('The screen stops more than you told Janet. She may forbid something that is safe.');
  return lessons;
}
export const refusalText = (refusal: Refusal): string => ({
  over: 'Janet already has your answer.', again: 'That is done already.', time: 'There is no time left for that.', first: 'Something else comes first.', later: 'Nobody sits in the chair now.', places: 'The screen has no free place.', nothing: 'With no comparison the program stops nothing, and nothing would reach Eric.',
})[refusal];

export const cedarTerms: readonly (readonly [string, string])[] = [
  ['Human in the loop', 'A person has to say yes before a program acts. It helps only when that person can see what is wrong and has the time to say no.'],
  ['Rubber stamp', 'An approval that is always given. It looks like a check, and it stops nothing.'],
  ['Automation bias', 'People believe what a program proposes, more so when it is nearly always right.'],
  ['False positive', 'Something that was stopped although it was right. It costs somebody’s time and somebody waits.'],
  ['Alert fatigue', 'So many false alarms that the real one is missed or never read.'],
  ['Fault injection', 'Putting a known mistake in on purpose, to see whether the check stops it. Here only in a copy that switches nothing off.'],
];
