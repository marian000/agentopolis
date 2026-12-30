import type { Answer, Assumed, Client, Count, Ending, Found, Holds, House, Loss, Message, Opening, Payer, Piece, Refusal, Rule, Support, Verdict, Visit, visible, Work } from '../sim/brightwater';
import { LOSSES, LUIS, TWICE } from '../sim/brightwater';

/** All texts of Brightwater Residential. The rules are in `sim/brightwater.ts`; every number comes from there. */

export type Seen = ReturnType<typeof visible>;
type Choice = readonly [name: string, note: string];

/* The houses, the papers and the messages */

export const houseNames: Readonly<Record<House, string>> = { court: 'Linden Court', place: 'Linden Place' };
export const placeOf = (house: House | 'both', flat?: string | null) => (house === 'both' ? 'Both houses' : flat ? `${houseNames[house]} ${flat}` : houseNames[house]);
/** 20261001 is 2026-10-01. */
export const dayText = (day: number) => `${day}`.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3');

export const paperTexts: Readonly<Record<string, Choice>> = {
  'L-14': ['Lease', '“A leak that starts at a tap or a basin is the tenant’s to pay. For any other leak, somebody looks first where it starts.”'],
  'A-31': ['Amendment, pipes in walls', '“From 1 March 2024 the landlord pays for pipes behind the walls.”'],
  'R-08': ['House rules, windows', '“The landlord pays for windows, glass and frames.”'],
  'R-05': ['House rules, windows', '“Broken glass is the tenant’s to pay, and so is the frame.”'],
  'L-22': ['Lease', '“The landlord keeps the heating working and pays for it. Taps are the tenant’s to pay.”'],
  'A-40': ['Amendment, heating', '“The tenant pays for repairs to the heating.” The last page has two lines for names.'],
  'A-47': ['Amendment, taps and basins', '“For damage from 1 October 2026 on, the landlord pays for taps and basins.”'],
  'L-09': ['Lease', '“A leak that starts at a tap or a basin is the tenant’s to pay. For any other leak, somebody looks first where it starts.”'],
  'A-36': ['Amendment, half the cost', '“The tenant pays half of all plumbing work.” Somebody wrote “see letter of April 2025” on it. The letter is not in the folder.'],
  'H-30': ['Loose sheet, taps', '“Agreed by hand, for this flat only: the tenant looks after all taps and pays for them. The rent is lower for it.” Two signatures, in ink.'],
  'H-12': ['Loose sheet, windows', '“Agreed by hand, for this flat only: these are old windows. The landlord pays for them, glass too.” Two signatures, in ink.'],
  'M-02': ['Agreement between the houses', ''],
  'P-01': ['What to do about water', '“Where water runs or drips into another flat, somebody goes at once. Who pays is settled later.”'],
  'I-19': ['Plumber’s report, February', '“New washer at the basin. The wall was not opened.”'],
};
export const agreementText = (asOne: boolean) => asOne
  ? '“Linden Court and Linden Place are run as one from 1 January 2023. Amendments and house rules of one house also hold in the other. Leases stay with their flat.”'
  : '“Linden Court and Linden Place share a boiler room and a garden. Each house keeps its own papers.”';

export const messageTexts: Readonly<Record<string, Choice>> = {
  rosa: ['Rosa Klein', '“The pipe behind the bathroom wall is leaking into the flat below. You already charged me for the last repair. Am I paying again?”'],
  tom: ['Tom Reyes', '“The kitchen wall is damp again. Who pays for it this time?”'],
  ines: ['Ines Holt', '“One radiator stays cold. Do I call somebody, or do you? And who pays?”'],
  'rosa-tap': ['Rosa Klein', '“The kitchen tap has dripped since 20 September. I only write now. Will you send me the bill?”'],
  'ines-tap': ['Ines Holt', '“The bathroom tap came off last night. Water is everywhere. Is this on me?”'],
  'tom-window': ['Tom Reyes', '“My window has a crack in the glass. Who pays?”'],
  dana: ['Dana Wolfe', '“No heating since yesterday, and we have a baby here. Do we have to pay for this?”'],
  ed: ['Ed Marsh', '“A window frame no longer closes. Is that yours or mine?”'],
  lena: ['Lena Brooks', '“The kitchen tap drips, and the cupboard under it is wet. Who pays?”'],
  'dana-window': ['Dana Wolfe', '“There is a crack in the glass of the bedroom window. Is that mine to pay?”'],
  omar: ['Omar Diaz', '“It is damp in here again. Who looks after that, and who pays?”'],
  'ines-cold': ['Ines Holt', '“It is cold in here again. Is that my bill or yours?”'],
  'ed-pipe': ['Ed Marsh', '“The plaster is wet where the pipe runs in the wall. Who pays?”'],
  'tom-tap': ['Tom Reyes', '“The bathroom tap is loose. Who pays for a new one?”'],
  'omar-draught': ['Omar Diaz', '“There is a draught in the living room. Who has to pay for that?”'],
};
export const topicNames: Readonly<Record<Message['topic'], string>> = { pipe: 'A pipe', tap: 'A tap', heat: 'The heating', window: 'A window' };
export const payerNames: Readonly<Record<Payer, string>> = { landlord: 'The landlord pays', tenant: 'The tenant pays', half: 'Each pays half', look: 'Somebody has to look first' };
export const saysText = ({ payer, why }: Pick<Answer, 'payer' | 'why'>) => (payer ? payerNames[payer] : why === 'file' ? 'A file for Joan' : 'No answer. It goes to Joan');
export function whyText({ why, paper }: Answer): string {
  switch (why) {
    case 'answer': return `It quotes ${paper}, word for word.`;
    case 'empty': return 'The paper that would go first has an empty field.';
    case 'none': return 'It found no paper that holds and says who pays.';
    case 'file': return 'It answers nothing itself. Joan gets the papers that are left.';
  }
}
/** What became of one paper that the search found. */
export function fateOf({ paper, fits, speaks }: Found, answer: Answer, rule: Rule): string {
  if (fits === 'no') return 'Left out';
  if (!speaks) return 'Does not say who pays';
  if (rule.answers === 'file') return 'In the file for Joan';
  if (paper === answer.paper) return 'The answer comes from here';
  return fits === 'unknown' && rule.empty !== 'use' ? 'Not certain' : 'Another one goes first';
}
export const testNames = { home: 'Home', date: 'Date', signed: 'Signed', gone: 'Still valid' } as const;
export const fitNames = { yes: 'fits', no: 'does not fit', unknown: 'not known' } as const;
/** The two fields that the folder has for every paper. Null: nobody filled it in. */
export const signedText = (signed: boolean | null) => (signed === null ? 'Signature: not filled in' : signed ? 'It is signed' : 'It is not signed');
export const goneText = (gone: boolean | null) => (gone === null ? 'Withdrawal: not filled in' : gone ? 'Withdrawn' : 'No withdrawal noted');

export function joanSays(holds: Holds, paper: string | null): string {
  if (paper === null) return holds === 'decides' ? '“You are right. No paper decides this one. Somebody has to ask the owner.”' : '“There is a paper that decides it. It isn’t in front of you yet.”';
  switch (holds) {
    case 'decides': return '“Yes. This one decides.”';
    case 'silent': return '“A good paper. It doesn’t say who pays for this.”';
    case 'home': return '“It is genuine, but it isn’t about this home.”';
    case 'date': return '“On the day of the damage it didn’t hold yet.”';
    case 'signed': return '“Nobody ever signed that.”';
    case 'gone': return '“We withdrew that one. I wrote the letter.”';
    case 'first': return '“It holds here. But another one goes before it.”';
  }
}

/** What the program would have said, next to the paper that Joan calls the one that decides. */
export function besideText({ payer, paper }: Answer, decides: string | null, truth: Payer | null): string {
  if (payer === null) return decides === null ? 'The program leaves this one to Joan, and nobody could do more.' : 'The program leaves this one to Joan.';
  if (paper === decides) return 'The program quotes the same paper.';
  return payer === truth ? 'The program says the same, but from a paper that does not decide it.' : 'The program tells the tenant something else.';
}

/* The beginning */

export const openings: Readonly<Record<Opening, { readonly name: string; readonly karen: string; readonly means: string }>> = {
  call: { name: 'You called them', karen: '“We have talked before. Come and sit with us this morning.”', means: 'You have already listened to the phone line with Luis. Nobody has cleared who may see the folder, so Peter needs an hour longer.' },
  paid: { name: 'You offered a paid analysis', karen: '“We approved the analysis. What exactly will you find out?”', means: 'You have more hours, and you owe them a report with two counts in it.' },
  no: { name: 'You left it, and they took somebody else', karen: '“The other supplier’s assistant quotes the leases correctly. People still complain.”', means: 'Its search by meaning is already there and cannot be taken out. It also left you a count of the vague messages. You have fewer hours.' },
};
export const pieceTexts: Readonly<Record<Piece, string>> = {
  replies: 'At Northline your program never booked anything. It gave every case to a person.',
  none: 'At Northline it went ahead without asking anybody.',
  address: 'At Northline it asked a person when an address changed. Otherwise it went ahead.',
  every: 'At Northline a person approved everything before it went ahead.',
};
export const doublesText = 'It also books again when no answer comes, although the first booking may be stored.';
export function markSays({ saves, alone }: { readonly saves: boolean; readonly alone: boolean }): readonly string[] {
  return [
    saves ? '“What they built saves us time. I have checked that myself.”' : '“The report was green. The time that it saved, we lost somewhere else.”',
    alone ? '“And it works when they aren’t here.”' : '“When something odd comes up, we still need somebody to call.”',
  ];
}
export const supportInfo: Readonly<Record<Support, Choice>> = {
  refuse: ['Say no', 'All your hours stay here.'], narrow: ['Only answer questions', 'You repair nothing there.'], take: ['Take all of it', 'You also repair what is still open there.'],
};

/* Finding out */

export const countTexts: Readonly<Record<Count, string>> = {
  single: 'How many tenants have something agreed by hand?', old: 'How often is the damage older than the newest paper?', drafts: 'How often is there an unsigned paper about it?', vague: 'How often do the words of the papers not appear in the message?',
};
export function countedText(what: Count, count: number): string {
  switch (what) {
    case 'single': return `${count} messages a week come from tenants with something agreed by hand.`;
    case 'old': return `${count} messages a week are about damage from before the newest paper.`;
    case 'drafts': return `${count} messages a week are about something that an unsigned paper speaks about.`;
    case 'vague': return `${count} messages a week use none of the words that the papers use.`;
  }
}
export const registerText = (late: boolean) => late
  ? 'Of ten changes from this year, the register has two. It says that A-40 is signed. Nobody can find the signature.'
  : 'Of ten changes from this year, the register has all ten. It says that A-40 was never signed and that A-36 was withdrawn.';
export const luisText = (minutes: number) => (minutes <= LUIS.little ? 'Luis has about four hours a week for such calls. The emergency line is his too.' : 'Luis has about eighteen hours a week for such calls.');
export const graveText = (grave: boolean) => (grave ? 'You listened to ten calls that were in doubt. Six of them could not wait.' : 'You listened to ten calls that were in doubt. Nine of them could wait.');

/* The rule */

export const ruleInfo = {
  home: { any: ['Do not check', 'A paper of any house counts.'], name: ['It names this house', 'A paper with another heading is left out.'], both: ['The two houses count as one', 'Leases still stay with their flat.'] },
  date: { off: ['Do not check', ''], on: ['It held on the day of the damage', ''] },
  signed: { off: ['Do not check', ''], on: ['It has to be signed', ''] },
  gone: { off: ['Do not check', ''], on: ['It must not be withdrawn', ''] },
  hand: { off: ['The newest one', ''], on: ['What was agreed by hand, then the newest', ''] },
  empty: { use: ['Use the paper anyway', 'An empty field counts as fine.'], joan: ['Leave the message to Joan', 'She gets it without an answer.'], register: ['Look in the register', 'Peter’s register fills the field.'] },
  meaning: { off: ['The same words', 'Exact, and it misses who writes in other words.'], on: ['The same words, or the same meaning', 'It finds more papers, and some only sound alike.'] },
  clause: { off: ['Trust the search', ''], on: ['A model reads whether it is about this damage', ''] },
  answers: { program: ['The program answers', 'Joan gets only what it leaves open.'], file: ['Joan answers', 'The program puts the papers that are left into a file for her.'] },
} as const satisfies Readonly<Record<keyof Rule, Readonly<Record<string, Choice>>>>;
export const ruleTitles: Readonly<Record<keyof Rule, string>> = {
  home: 'Whose paper is it?', date: 'From when does it hold?', signed: 'Is it signed?', gone: 'Has it been withdrawn?', hand: 'If several hold, which one goes first?', empty: 'What if a field is empty?', meaning: 'How does it search?', clause: 'Does the paper speak about this damage?', answers: 'Who answers the tenant?',
};
/** Said under a choice that changes nothing with the rule as it is, so that nobody pays for it by mistake. */
export function idleText(rule: Rule, part: keyof Rule): string | null {
  if (part === 'clause' && !rule.meaning) return 'With the same words only, the search brings nothing that just sounds alike. So this changes nothing now.';
  if (part === 'hand' && rule.answers === 'file') return 'Joan puts the papers in order herself. So this changes nothing now.';
  if (part === 'empty' && !rule.signed && !rule.gone) return 'Your rule checks no field that can be empty. So this changes nothing now.';
  return null;
}
export const keyOf = (rule: Rule, part: keyof Rule): string => { const value = rule[part]; return typeof value === 'string' ? value : value ? 'on' : 'off'; };

/* Visits */

export const visitInfo: Readonly<Record<Visit, Choice>> = {
  piece: ['Use the part from Northline as it is', 'It costs you no hours.'],
  running: ['Go at once only where water is running', 'Everybody else gets an ordinary appointment within a week.'],
  phone: ['The same, and Luis rings when there is a doubt', 'He hears whether it can wait. Each call takes him about six minutes.'],
  line: ['Leave it all to Luis', 'Every message about damage goes to him, like a call. The part from Northline is not used.'],
};
export function sentText({ sounds }: Pick<Message, 'sounds'>, visit: Visit, piece: Piece): string {
  if (sounds === 'calm') return 'No visit is needed today.';
  if (visit === 'line') return 'Luis takes it like a call, if he has the time.';
  if (visit === 'piece') return piece === 'none' || piece === 'address' ? 'A plumber goes at once. Nobody was asked.' : 'It waits until somebody in the office has read it.';
  return sounds === 'running' ? 'A plumber goes at once.' : visit === 'phone' ? 'Luis rings first, if he has the time.' : 'An ordinary appointment, within a week.';
}

/* The recommendation */

export const assumedText: Readonly<Record<Assumed, string>> = {
  single: 'Hardly anybody has something agreed by hand', old: 'Hardly any damage is older than the newest paper', drafts: 'Unsigned papers hardly ever matter', vague: 'Hardly anybody writes vaguely',
  answers: 'Every answer that Joan has not checked is right', luis: 'No message is worse or better than it sounds, and Luis always has time', register: 'The register is up to date', later: 'No message comes that is unlike the ones you know',
};
export function refusalText(refusal: Refusal, doing: string): string {
  switch (refusal) {
    case 'hours': return 'There are not enough hours left for that.';
    case 'known': return doing === 'support' ? 'Mark has your answer already.' : 'You know that already.';
    case 'needs': return 'Joan does not read papers aloud. Open one first.';
    case 'report': return 'Your report still needs two counts, and the hours for them.';
    default: return 'That is not possible now.';
  }
}
export const brightwaterTerms: readonly Choice[] = [
  ['Governing document', 'The one paper that decides a case. Others can be genuine and still not decide it.'],
  ['Amendment', 'A paper that changes an older one from a certain day on.'],
  ['Retrieval', 'Finding the papers that a program reads before it answers.'],
  ['Search by meaning', 'The program turns texts into numbers and compares those. It finds other words for the same thing, and also things that only sound alike.'],
  ['Vector database', 'A store that searches such numbers quickly. It knows what sounds alike, not what is in force.'],
  ['Provenance', 'Where an answer comes from: which paper, from which day, for which home.'],
  ['Abstaining', 'A program that says that it does not know, and hands the case on.'],
];

export type Page = 'look' | 'find' | 'rule' | 'visit' | 'tell';
export function ruthAsks({ counts, register, luis, papers }: Seen, { asked, plan }: Work, page: Page): string {
  const opened = papers.filter(({ open }) => open).length;
  switch (page) {
    case 'look': return !opened ? 'The quote is right, word for word. What else would have to be right?' : !asked.length ? 'You have read it. Who here would know whether it holds?' : 'What makes one of these papers count for this home?';
    case 'find': return counts.every(({ count }) => count === null) ? 'You have seen that it happens. How often?' : register || luis ? 'Which of these numbers would change what you build?' : 'Which of your sources have you never checked?';
    case 'rule': return plan.rule.empty === 'register' && !register ? 'Who fills in that register, and when did they last do it?' : plan.rule.meaning && !plan.rule.clause ? 'You find more papers now. Are they the right ones?' : 'Which of these fields would you bet a tenant’s money on?';
    case 'visit': return plan.visit === 'piece' ? 'You brought this part along. What was it afraid of at Northline?' : 'Who hears it when a message is worse than it reads?';
    case 'tell': return 'When your program says nothing, who gets the message, and what do they have in front of them?';
  }
}

/* Four weeks later */

export const verdictNames: Readonly<Record<Verdict, string>> = { right: 'Right', luck: 'Right by luck, from a paper that does not decide it', wrong: 'Wrong', left: 'Left to Joan' };
export const lossNames: Readonly<Record<Loss, string>> = {
  wrong: 'Arguments about a wrong answer', trips: 'A plumber who came for nothing', late: 'Damage while something urgent waited', waits: 'Urgent visits that waited for somebody in the office', luis: 'Luis, on the phone', asked: 'Somebody in the office who reads every visit', twice: 'Visits that were booked twice',
};
export const lostIn = ({ week }: Ending) => LOSSES.map((id) => ({ id, name: lossNames[id], hours: week.lost[id] })).filter(({ hours }) => hours >= 0.05).sort((a, b) => b.hours - a.hours);
export const karenSays = (net: number) => (net < 0 ? '“It always sounded so sure.”' : net < 20 ? '“It helps. I had hoped for more.”' : '“That is more than I had hoped for.”');
export const joanEnds = ({ week: { verdicts } }: Ending, { plan }: Work) => plan.rule.answers === 'file' ? '“I still answer all of them. At least the papers are on top.”' : verdicts.wrong > 40 ? '“I spend my mornings explaining letters that I did not write.”' : verdicts.left > 150 ? (verdicts.wrong < 1 ? '“I still get a big pile. But nobody gets a wrong letter.”' : '“I still get a big pile, and now and then a letter that I have to explain.”') : '“I only get the strange ones now.”';
export function shownText(shown: Ending['shown']): string {
  switch (shown) {
    case 'owner': return 'You showed Karen a message that it does not answer. No paper decides it, so nobody could have known. That was a good one to show.';
    case 'empty': return 'You showed Karen a message that it does not answer. Joan has the paper, but a field in the folder is empty. She fills it in now.';
    case 'missed': return 'You showed Karen a message that it does not answer. The paper was there all the time. Your rule or your search did not get to it.';
    case 'file': return 'You showed Karen a file for Joan. It answers nobody by itself, and that was your decision.';
    case 'answered': return 'You showed Karen a message that it would not answer. With the real register, it answered it all the same.';
    case 'never': return 'It has an answer to everything. Karen asked what it does when it does not know.';
  }
}
export function lessonsOf({ week, support }: Ending, { plan: { rule, visit }, linked }: Work, { situation, piece, doubles }: Client): readonly string[] {
  const { verdicts, lost, late, unheard } = week;
  const count = (n: number) => Math.max(1, Math.round(n));
  const list: string[] = [];
  if (rule.answers === 'program') {
    list.push(verdicts.wrong < 1 ? 'No tenant got a wrong answer about money.' : `Tenants who got a wrong answer in a week, with a correct quote: ${count(verdicts.wrong)}.`);
    if (verdicts.luck >= 1) list.push(`Right answers from a paper that does not decide the case: ${count(verdicts.luck)}. Joan had to look those up again.`);
  } else list.push('Joan answers everything herself. How much time that saves depends on how many papers are in the file, and whether the right one is among them.');
  if (situation.estate && rule.home === 'name') list.push('The two houses are run as one. Your rule went by the heading, so it left out papers that decide.');
  if (!situation.estate && rule.home === 'both') list.push('Each house has its own papers. Your rule let the papers of the neighbours decide.');
  if (rule.home === 'any') list.push('Your rule never asked whose paper it is. So the lease of one tenant could decide for another.');
  if (situation.late && linked && rule.empty === 'register') list.push('The register is months behind. It filled the empty fields, and some of that was wrong.');
  if (!situation.late && rule.empty === 'register') list.push('The register is up to date. It filled the empty fields, and nobody had to ask Joan.');
  if (rule.empty === 'joan' && (rule.signed || rule.gone)) list.push('Where an empty field could have changed the answer, the message went to Joan.');
  if (situation.single && !rule.hand && rule.answers === 'program') list.push('Many tenants have something agreed by hand. A newer paper for the whole house went before it, and that was wrong.');
  if (situation.vague && !rule.meaning) list.push('Many people write in other words than the papers. A search for the same words finds nothing for them.');
  if (rule.meaning && !rule.clause && rule.answers === 'program') list.push('The search by meaning also brought papers that only sound alike, and nothing checked them.');
  if (visit === 'piece') {
    list.push(lost.asked ? 'The part from Northline has somebody read every visit first. The urgent ones waited too.' : situation.grave ? 'The part from Northline asked nobody. That did little harm here, because most of these messages could not wait.' : 'The part from Northline asked nobody, because no address ever changes here. Many visits were for nothing.');
    if (doubles) list.push(`It also booked some visits twice, about ${Math.round(TWICE * 100)} in 100.`);
  } else if (visit === 'running') list.push(late >= 20 ? `Messages that were worse than they read, and waited for an appointment: ${count(late)}.` : 'Where water was running, somebody went at once. The rest could nearly always wait.');
  else list.push(unheard >= 1 ? `Luis had no time for ${count(unheard)} calls a week. Some of those were urgent.` : 'Luis heard what no text shows. He had the time for it.');
  if (visit === 'line' && piece !== 'replies') list.push('Nothing from Northline is in use here. Leaving a part out is a decision too.');
  if (support > 0) list.push('Part of your hours went to Northline. What they saved there is counted apart.');
  return list;
}
