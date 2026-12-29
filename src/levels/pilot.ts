import type { Pilot, Assumed, Change, Count, Ending, Payer, Refusal, Scale, Trouble, visible, Who, Work } from '../sim/pilot';
import { PAYERS } from '../sim/pilot';

/** All texts of the pilot at Northline Freight. The rules are in `sim/pilot.ts`; every number comes from there. */

export type Seen = ReturnType<typeof visible>;
type Choice = readonly [name: string, note: string];
const tenth = (hours: number) => Math.round(hours * 10) / 10;

/* Seven shipments */

export interface Story {
  readonly who: string;
  readonly day: string;
  readonly at: string;
  /** What the program proposed, what people did, and what became of it. */
  readonly plan: string;
  readonly did: string;
  readonly end: string;
}
const bookings: Readonly<Record<string, Story>> = {
  '49104': { who: 'Priya Nair, Nair Fabrics', day: 'Monday', at: '09:12', plan: 'Thursday afternoon, at dock 2.', did: 'Tom, a dispatcher, read it and agreed.', end: 'Delivered on Thursday, at dock 2.' },
  '49118': { who: 'Marcus Bell, Bell Supply', day: 'Tuesday', at: '10:05', plan: 'Wednesday morning, at the back gate.', did: 'Tom asked Denise. She rang the depot and heard that the back gate is shut this week. She corrected it and told Tom what to write.', end: 'Delivered on Wednesday, at the front.' },
  '49127': { who: 'June Walsh, Walsh Print', day: 'Wednesday', at: '11:30', plan: 'Friday morning, on an ordinary truck.', did: 'The email said “like last time”. Denise found the old email: the press needs a tail lift and two people. She moved it to another truck.', end: 'Delivered on Friday, with a tail lift.' },
  '49135': { who: 'Ana Ruiz, Ruiz Kitchens', day: 'Wednesday', at: '15:40', plan: 'Thursday afternoon, at the side door.', did: 'Nobody at dispatch did anything. Luis, at the Eastside depot, had an older paper and rang to ask which one was true.', end: 'Delivered on Thursday, at the side door.' },
  '49142': { who: 'Paul Quinn, Quinn Paint', day: 'Thursday', at: '09:50', plan: 'Friday morning, at dock 1.', did: 'Tom read it and agreed. Then Denise read it too, because she has always read everything.', end: 'Delivered on Friday, at dock 1.' },
  '49150': { who: 'Ray Stone, Stone Hardware', day: 'Thursday', at: '19:25', plan: 'Nothing. This request never entered the program.', did: 'Sam, on the evening shift, did it by hand. The board of the depot was already open on the other screen.', end: 'Delivered on Friday morning.' },
  '49156': { who: 'Dee Marlow, Marlow Garden', day: 'Thursday', at: '20:10', plan: 'Friday morning, at the main door.', did: 'Sam read it and agreed.', end: 'Delivered on Friday, at the main door.' },
};
/** The same signs where only replies were built. */
const answers: Readonly<Record<string, Story>> = {
  '49104': { ...bookings['49104']!, plan: 'A reply: it arrives on Thursday afternoon, at dock 2.', did: 'Tom, a dispatcher, looked at the reply. It was right.' },
  '49118': { ...bookings['49118']!, plan: 'A reply: it arrives on Wednesday morning, at the back gate.', did: 'Tom asked Denise. She rang the depot and heard that the back gate is shut this week. She wrote to the customer again.' },
  '49127': { ...bookings['49127']!, plan: 'A reply: it arrives on Friday morning.', did: 'The customer had also asked whether it comes “like last time”. Denise found the old email: the press needs a tail lift and two people. She moved it to another truck and wrote again.' },
  '49135': { ...bookings['49135']!, plan: 'A reply: it arrives on Thursday afternoon, at the side door.', did: 'Nobody at dispatch did anything. The customer showed the reply to Luis, at the Eastside depot. He had an older paper and rang to ask which one was true.' },
  '49142': { ...bookings['49142']!, plan: 'A reply: it arrives on Friday morning, at dock 1.', did: 'Tom looked at the reply. Then Denise looked at it too, because she has always read everything.' },
  '49150': { ...bookings['49150']!, did: 'Sam, on the evening shift, answered by hand. The board of the depot was already open on the other screen.' },
  '49156': { ...bookings['49156']!, plan: 'A reply: it arrives on Friday morning, at the main door.', did: 'Sam looked at the reply. It was right.' },
};
export const repliesOnly = ({ cut }: Pick<Pilot, 'cut'>) => cut === 'replies';
export const storyOf = (id: string, replies: boolean) => (replies ? answers : bookings)[id]!;
export const payerNames = { denise: 'Denise', tom: 'Tom', depot: 'Luis, at the depot', sam: 'Sam, on the evening shift' } as const;
export const minutesText = (minutes: number) => (minutes < 1 ? 'Half a minute' : minutes < 2 ? 'Not quite two minutes' : `${minutes} minutes`);
export const clock = (seconds: number) => (seconds ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : '');
export const sideNames = { find: 'Find the shipment', dock: 'See whether the dock is free', correct: 'Correct what the program proposed', send: 'Finish and confirm' } as const;

/* Counting */

export const countTexts: Readonly<Record<Count, Choice>> = {
  fixes: ['How often did somebody correct the program, and why?', 'First follow a shipment that somebody had to correct.'],
  calls: ['How often do the depots ring?', 'First follow a shipment that a depot rang about.'],
  evening: ['How many evening requests are quicker by hand?', 'First do one evening request both ways.'],
  twice: ['What does the second look find?', 'First follow a shipment that two people read.'],
};
export function countedText(what: Count, { fixes, calls, evening, twice }: Seen): string | null {
  switch (what) {
    case 'fixes': return fixes && `Denise’s corrections last week: ${fixes.stale} because of a gate or a dock that the program did not know about, and ${fixes.rare} because the request was unusual. They took ${tenth(fixes.minutes / 60)} h.`;
    case 'calls': return calls && `Calls from the depots last week: ${calls.count}. That is ${tenth(calls.minutes / 60)} h that dispatch never sees.`;
    case 'evening': return evening && `${evening.slow} of ${evening.all} evening requests a week are quicker by hand.`;
    case 'twice': return twice && (twice.found
      ? `The second look takes ${tenth(twice.minutes / 60)} h a week. Mistakes that it found and the first one missed: ${twice.found}.`
      : `The second look takes ${tenth(twice.minutes / 60)} h a week. It found nothing that the first one missed.`);
  }
}
export const asksText = (asks: number) => asks < 2 ? 'Hardly any questions come to you in a week.' : `About ${asks} questions a week come to you. When you are gone, each one takes somebody a quarter of an hour.`;
export const leadText = (much: boolean) => (much ? 'Gail really has the five hours a week that Mark promised.' : 'Mark promised five hours of Gail’s week. She also leads a shift, and has one.');

/* The way of working */

export const changeInfo: Readonly<Record<Change, Choice>> = {
  board: ['Show the depots’ live board in the program', 'The program sees at once when a gate is shut or a dock is taken. Alan has to look after the link.'],
  list: ['Give every depot a list of today’s changes', 'They can see which paper is the last one. Somebody has to keep the list right.'],
  once: ['Let only one person read each request', 'Whoever sends it reads it. Nobody reads it a second time.'],
  notes: ['Write down what you answer', 'Dispatchers can look up what somebody has asked before. Notes get old, so somebody has to look after them.'],
  owner: ['Put Gail, a shift lead, on call', 'She may correct, decide and approve, by day and in the evening. Mark promises five hours of her week, needed or not.'],
  out: ['Leave unusual requests to people', 'The program cannot tell them well, so one ordinary request in four is done by hand too.'],
  teach: ['Sit with the evening shift for an evening', 'If they use the program, they choose for themselves when it is quicker.'],
};
export const upkeepNames: Readonly<Partial<Record<Change, string>>> = { board: 'Alan looks after the link to the board', list: 'Somebody keeps the list for the depots right', notes: 'Somebody keeps the written answers fresh' };
export const scaleInfo: Readonly<Record<Scale, Choice>> = {
  widen: ['Widen it', 'The evening shift uses the program too. That is what Mark wants.'],
  keep: ['Keep it as it is', 'The day shift uses it. In the evening, whoever likes it.'],
  narrow: ['Only the calm half of the depots', 'Their gates and docks seldom change. For the others, everything is done by hand again.'],
  stop: ['Stop it', 'Everybody works as before the program.'],
};
export const assumedText: Readonly<Record<Assumed, string>> = {
  fixes: 'Nobody has to correct the program', calls: 'The depots never ring', evening: 'The program is quicker for every evening request', twice: 'The second look costs nothing and finds nothing',
  asks: 'Nobody needs your answers', time: 'Whoever has to do something has the time for it',
};

/* A day without the player */

export interface Moment { readonly at: string; readonly name: string; readonly text: string }
export const troubleTexts: Readonly<Record<Trouble, Moment>> = {
  gate: { at: '09:20', name: 'A gate is shut', text: 'The program says back gate for Bell Supply. The gate is shut this week.' },
  wish: { at: '10:40', name: '“Like last time”', text: 'Walsh Print wants Friday, “like last time”. Last time it was a tail lift, two people and another truck.' },
  question: { at: '13:15', name: 'A question for you', text: 'Tom does not know what the program does when a customer names two shipments. He looks at your empty chair.' },
  papers: { at: '17:50', name: 'Two papers', text: 'Luis at the Eastside depot has two papers for one pallet. They name different doors. The day shift has gone home.' },
  evening: { at: '19:30', name: 'Something wrong after hours', text: 'Sam sees that the program has chosen a dock that is taken. The day shift has gone home.' },
};
/** What happened when the player kept out of it, sentence by sentence. */
export function dealtText(trouble: Trouble, who: Who, left: { readonly denise: number; readonly gail: number } | null, owner: boolean): readonly string[] {
  const gail = Math.round(left?.gail ?? 0);
  const used = owner ? 'Gail is on call, but her time for today is used up.' : '';
  const by: Readonly<Record<Trouble, Readonly<Partial<Record<Who, string | readonly string[]>>>>> = {
    gate: {
      way: 'The program already shows the gate as shut. It proposes the front door, and Tom agrees.',
      denise: `Tom asks Denise. She still has ${Math.round(left?.denise ?? 0)} minutes for this today. She rings the depot and corrects it.`,
      gail: `Denise has no time left for this today. Gail has ${gail} minutes. She rings the depot and corrects it.`,
      nobody: ['Denise has no time left for this today.', used, 'The truck leaves for the back gate.'],
    },
    wish: {
      way: 'This one stays with people. Tom reads the old email and books the right truck himself.',
      gail: `Gail has ${gail} minutes left today. She opens the old email, changes the truck and approves it at 10:52.`,
      nobody: ['Alan has access. Denise knows the customer. Neither knows who may approve another truck.', used, 'They ask Mark, who is in a meeting. It is approved at 14:10.'],
    },
    question: {
      way: 'Tom looks it up in your notes. It takes him a minute.',
      gail: `Gail has ${gail} minutes left today. She knows the answer.`,
      nobody: ['Nobody knows.', used, 'Tom tries it out, asks two people and writes to the customer himself.'],
    },
    papers: {
      way: 'Luis looks at his list. It shows the last change. Nobody rings.',
      gail: `Luis rings dispatch. Gail still has ${gail} minutes today and tells him which one is true.`,
      nobody: ['Luis rings dispatch.', used, 'Sam finds the right paper after twenty minutes. The truck waits.'],
    },
    evening: {
      gail: `Sam calls Gail, who has ${gail} minutes left today. She gives it another dock.`,
      nobody: ['Sam may not change it.', used, 'It waits for the morning, and so does the truck.'],
    },
  };
  return [by[trouble][who] ?? []].flat().filter(Boolean);
}
export const helpedText = 'You solved it in five minutes. You don’t know what they would have done.';

export function refusalText(refusal: Refusal, doing: string): string {
  switch (refusal) {
    case 'hours': return 'There are not enough hours left for that.';
    case 'known': return doing === 'day' ? 'You have already watched a day like this one. Change something first.' : 'You know that already.';
    case 'needs': return doing === 'change' ? 'Mark gives away nobody’s hours before he has seen a number. Count something first.' : 'You have not seen a reason to look at that yet.';
    default: return 'That is not possible now.';
  }
}

export const pilotTerms: readonly Choice[] = [
  ['Pilot', 'A new system does real work for some of the people, for a limited time, before everybody gets it.'],
  ['Shadow work', 'Work that people do around a system and that no report counts.'],
  ['Handover', 'The day on which somebody else becomes responsible. Notes are only a part of it: they also need access, time and the right to decide.'],
  ['On call', 'One named person has time for problems, and may decide.'],
  ['Upkeep', 'What a change costs every week after it is built.'],
];

/* Ruth */

export type Page = 'look' | 'work' | 'day' | 'tell';
export function ruthAsks(seen: Seen, { followed, both, counts, changes }: Work, page: Page): string {
  const day = seen.days.at(-1);
  switch (page) {
    case 'look':
      if (!followed.length) return 'The report counts what the program finished. What does it not count?';
      if (!counts.length) return both ? 'That was one evening request. Is it the usual one?' : 'You have seen that it happens. Do you know how often?';
      return counts.length < 3 ? 'Whose week have you not looked at yet?' : 'You have your numbers. Which of them would you leave alone?';
    case 'work':
      if (!followed.length) return 'You have changed nothing yet, and you have looked at nothing yet. Which comes first?';
      if (!counts.length) return 'You have seen one case. How many are there?';
      return changes.length ? 'Who has this on their desk every week from now on?' : 'What has to go away, and what is fine where it is?';
    case 'day':
      if (!day) return 'You leave in four weeks. When will you find out what they do without you?';
      if (!day.over) return 'You know the answer. Do they?';
      return day.past.some(({ who }) => who === 'you') ? 'Who would have done what you just did?' : 'What did you see that no report will ever show?';
    case 'tell': return 'Which part of a Monday still depends on somebody doing you a favour?';
  }
}

/* Four weeks later */

export const payerTexts: Readonly<Record<Payer, string>> = {
  denise: 'Denise, corrections', gail: 'Gail, on call', depots: 'The depots, on the phone', board: 'Alan, the link to the board', list: 'Somebody, the list for the depots', notes: 'Somebody, the written answers',
  look: 'Denise, the second look', asked: 'Dispatchers, questions without an answer', waits: 'The evening shift, waiting for the morning', wrong: 'Mistakes that nobody corrected', slower: 'The evening shift, slower than by hand',
  flaws: 'Mistakes that the construction already knew about',
};
/** Who paid, in hours of an average week. The dearest comes first. */
export const paidIn = ({ weeks }: Ending) => PAYERS.map((id) => ({ id, name: payerTexts[id], hours: weeks.reduce((sum, { paid }) => sum + paid[id], 0) / weeks.length / 60 })).filter(({ hours }) => hours >= 0.05).sort((a, b) => b.hours - a.hours);

export const markSays = ({ net, weeks }: Ending, scale: Scale) => {
  if (scale === 'stop') return '“You tell me to switch off something with a green report. Then show me why, slowly.”';
  const shown = weeks.reduce((sum, week) => sum + week.shown, 0) / weeks.length;
  if (net < 0) return '“Every number was green. When did this start?”';
  return net < shown * 0.6 ? '“It helps. I expected more from that report.”' : '“Quieter than I thought. That is what I was paying for.”';
};
export const deniseSays = ({ weeks }: Ending, scale: Scale) => {
  const [week] = weeks;
  if (scale === 'stop') return '“Then I know again what I have to do. It is a lot, but it is my own work.”';
  if (week!.open >= 1) return '“People still come to my desk. I have to send them away, and I don’t like it.”';
  return week!.paid.denise >= 60 ? '“An hour or two a week, the strange ones. I would have missed them.”' : '“Fewer people come to my desk than I expected. I noticed.”';
};
export function lessonsOf({ weeks }: Ending, { changes, scale, days, counts }: Work, { situation }: Pilot): readonly string[] {
  const [week, , , rush] = weeks;
  const has = (one: Change) => changes.includes(one);
  const list: string[] = [];
  if (scale === 'stop') return ['Nobody saves anything, and nobody has to clean up. The hours before the pilot are gone.', ...(counts.length < 2 ? ['You stopped it without many numbers. Nobody can tell you now what they would have said.'] : [])];
  list.push(week!.open >= 0.5 ? `Requests in an ordinary week that needed a correction, while nobody had the time: ${Math.max(1, Math.round(week!.open))}.` : 'In an ordinary week, everything that needed a correction got one.');
  if (rush!.open >= week!.open + 1) list.push(`In the busy week: ${Math.round(rush!.open)}. What fits exactly into a week does not fit into a full one.`);
  if (weeks[2]!.requests < week!.requests * 0.99) list.push('Whoever got too many mistakes typed by hand again. Every week, fewer requests went through the program.');
  if (scale === 'widen') {
    if (has('board')) list.push('The evening shift works with one screen now. The board is in the program.');
    else if (has('teach')) list.push(situation.slow ? 'The evening shift uses it where it is quicker. For most of their requests, that is not the case.' : 'The evening shift uses it for nearly everything, because it is quicker.');
    else if (situation.slow) list.push('The evening shift obeys. The report has never looked better, and their evenings got longer.');
  } else if (!situation.slow && scale === 'keep') list.push('Most of the evening shift still works by hand. For their requests, the program would have been quicker.');
  if (scale === 'narrow') list.push('Half of the depots went back to typing. The other half has little to complain about.');
  if (has('once')) list.push(situation.catches ? 'Nobody reads a request twice now. The second look used to find mistakes, and those reach the customer.' : 'Nobody reads a request twice now, and nobody misses it.');
  if (week!.paid.asked >= 120) list.push('Many questions had only one person who knew the answer. That was you.');
  if (has('owner') && week!.need.gail < week!.paid.gail / 2) list.push('Gail is on call and has little to do. Her hours are paid for all the same.');
  if (has('owner') && !situation.lead) list.push('Gail had one hour a week for this, not the five that Mark promised.');
  if (has('board') && !situation.stale && !(situation.slow && scale === 'widen')) list.push('The link to the board works. It solved a problem that Northline hardly had.');
  const helped = days.reduce((sum, { acts }) => sum + acts.filter((act) => act === 'help').length, 0);
  if (!days.length) list.push('You never tried a day without you. The first one was real.');
  else if (helped) list.push('On the day without you, you stepped in. In these four weeks, nobody did.');
  return list;
}
