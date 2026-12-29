import {
  breaks, convinces, DISPUTE, facts, minutes, misleads, repairs, requestOf, requests, shipmentOf, WAGE, weekOf,
  type Access, type Answer, type Candidate, type Cause, type Evidence, type Finding, type Form, type Kind, type Northline, type Outcome, type Person, type Plan, type Promised, type Question, type Refusal, type Request, type Rule, type Scan, type visible, type Work,
} from '../sim/northline';

/** All words of Northline Freight, the first client of the FDE simulator. Written for grown-ups, and all of it is invented. */

export type Seen = ReturnType<typeof visible>;

export const kindNames: Readonly<Record<Kind, string>> = { tracking: 'Tracking', change: 'Delivery change', exception: 'Exception' };

/** The company of each customer, and what they wrote. Difficulty and shorthand here must match `requests` in the rules. */
export const messages: Readonly<Record<string, readonly [company: string, message: string]>> = {
  48217: ['Reyes Dental', 'Where is our shipment NL-48217? The page has not helped.'],
  48220: ['Becker Tools', 'Can you tell me when NL-48220 gets here?'],
  48225: ['Nair Fabrics', 'Pls push NL-48225 to Thu PM, dock 2 only, no LTL before noon.'],
  48231: ['Foster Print', 'NL-48231, any news?'],
  48238: ['Lind Ceramics', 'Two crates came broken, the driver wrote OK on the slip, and your invoice still has all six. Who fixes which part?'],
  48240: ['Haddad Foods', 'Has NL-48240 left the depot yet?'],
  48244: ['Doyle Interiors', 'Change the address of NL-48244 to our Mill Road store, and tell me if that costs extra.'],
  48251: ['Ortiz Lighting', 'Where is NL-48251? Also, can the next one come on a Friday?'],
  48259: ['Marsh Clinic', 'You say refused at the door. Nobody here refused anything, and the vaccine samples are now warm.'],
  48266: ['Whitlock Books', 'Please confirm the status of NL-48266.'],
  48270: ['Cole Roofing', 'Status NL-48270 please.'],
  48277: ['Silva Marine', 'NL-48277: swap to tail-lift, 2 plt, POD to accounts not to me.'],
  48283: ['Grant Audio', 'Is NL-48283 coming today?'],
  48290: ['Petrov Labs', 'Consignee shut 12 to 2, driver logged fail 12:40, need redel and waive the fee per our T&Cs.'],
  48302: ['Jensen Bikes', 'When will NL-48302 arrive?'],
  48309: ['Osei Garden', 'Track NL-48309 for me, thank you.'],
  48315: ['Romero Wines', 'Hold NL-48315 at the depot, we collect, FCA terms, 1 plt.'],
  48322: ['Morgan Optics', 'ETA on 48322? Need POD and dims for the DC.'],
  48330: ['Adler Kitchens', 'Third time I write. Different answers from three of your people. I want the claim, the refund and someone who owns this.'],
  48337: ['Chung Paper', 'Where is order NL-48337?'],
  48344: ['Whitaker Pools', 'Split NL-48344: 3 plt to Dayton, rest as booked, appt req at both.'],
  48352: ['Demir Rugs', 'Any update on NL-48352?'],
  48360: ['Lowe Pharmacy', 'The label shows our old name, customs in Laredo stopped it, and your site says it moved. What do you need from me?'],
  48391: ['Hale Motors', 'Is NL-48391 at our door or not?'],
};

/** Today is Wednesday. */
const when = (at: string) => (at[0] === '1' ? `on Monday at ${at.slice(2)}` : at[0] === '2' ? `yesterday at ${at.slice(2)}` : `today at ${at.slice(2)}`);
/** As the tracking system writes it. */
export const stamp = (at: string) => `${['', 'Mon', 'Tue', 'Wed'][Number(at[0])]!} ${at.slice(2)}`;

const isHere = (at: string) => `Your shipment was delivered ${when(at)}.`;
const isComing = (at: string) => `Your shipment is on its way. The last scan was ${when(at)}.`;
const followsApi = ({ status, at }: Request) => (status === 'DELIVERED' ? isHere(at) : status === 'OUT FOR DELIVERY' ? 'Your shipment is out for delivery today.' : isComing(at));
/** The reply that Northline sent. */
export const sentText = (one: Request) =>
  one.kind === 'change' ? 'We have passed your change on to the depot.' : one.kind === 'exception' ? 'We are sorry to hear this. We are looking into it.' : followsApi(one);

/** What the player follows on the screen of the person who replied. */
export const replySteps: Readonly<Record<Kind, readonly (readonly [time: string, text: string])[]>> = {
  tracking: [['0:00', 'Opens the email.'], ['0:35', 'Copies the shipment number into the tracking page.'], ['1:20', 'Reads the status.'], ['2:10', 'Picks the matching template.'], ['3:00', 'Sends it. No other screen was opened.']],
  change: [['0:00', 'Opens the email.'], ['0:50', 'Finds the shipment on the dispatch screen.'], ['2:30', 'Types the change by hand.'], ['3:40', 'Rings the depot.'], ['5:00', 'Sends the reply.']],
  exception: [['0:00', 'Opens the email and reads it twice.'], ['1:30', 'Looks for the earlier emails.'], ['3:20', 'Asks a colleague.'], ['4:40', 'Writes a polite reply with no answer in it.'], ['6:00', 'Sends it and leaves a note.']],
};

const notHere: Readonly<Record<Exclude<Rule, 'api'>, string>> = {
  place: 'Your shipment is at our Northwest depot, not at your address. We will confirm the delivery time today.',
  parcels: 'One of your two parcels arrived. The other is still at our Northwest depot, and we will confirm its time today.',
  newest: 'Our driver brought your shipment back to the Northwest depot. We will confirm a new delivery time today.',
  signer: 'Your shipment is marked delivered, but nobody from your company signed for it. A person is checking it now.',
};
/** What a candidate would send. */
export function answerText(one: Request, answer: Answer, rule: Rule, delivered: boolean): string {
  if (answer === 'person') return 'Passed to a person.';
  if (answer === 'misread') return one.kind === 'tracking' ? 'Your shipment is on its way. (Leaves out the rest of the message.)' : one.kind === 'change' ? 'We have noted your request. (Misses one of the details.)' : 'Your claim has been approved. (Nobody approved it.)';
  if (one.kind === 'exception') return 'We have opened a claim and listed each of your points. Denise will call you today.';
  return one.kind === 'tracking' && one.status === 'DELIVERED' && !delivered && rule !== 'api' ? notHere[rule] : sentText(one);
}

const waitingNext: Readonly<Record<Cause, string>> = {
  place: 'Next morning: “Your page says delivered. We were open until six and nobody came.”',
  parcels: 'Next morning: “One box came. We ordered two.”',
  newest: 'Next morning: “Your driver took it away again. Your page still says delivered.”',
  signer: 'Next morning: “Nobody here signed for anything. Who is T. Vance?”',
};
/** What the customer wrote after the first reply. */
export const nextText = ({ kind, status }: Request, why: Cause | null) =>
  why ? waitingNext[why] : kind === 'exception' ? 'Two days later: “I still have no answer to my question.”' : kind === 'tracking' && status === 'DELIVERED' ? 'An hour later: “Found it at reception. Thanks.”' : 'No further message.';
export const signText = ({ by }: Scan) => (by === null ? 'Not signed' : `Signed by ${by}`);

/* Evidence, people and questions */

export const evidenceNames: Readonly<Record<Evidence, readonly [name: string, note: string]>> = {
  threads: ['The rest of each email thread', 'What customers wrote after the first reply'],
  events: ['The raw tracking events', 'Every scan, with place, parcel and signature'],
  denise: ['Two hours beside Denise, senior dispatcher', 'She can also be asked about single requests'],
};
export const personNames: Readonly<Record<Person, readonly [name: string, role: string]>> = {
  denise: ['Denise', 'Senior dispatcher'], alan: ['Alan', 'Integration engineer'], irene: ['Irene', 'Security lead'],
};
export const questionNames: Readonly<Record<Question, string>> = {
  show: 'Show me what happened', from: 'Where does this come from?', fails: 'What happens when it fails?', approve: 'Who can approve a change?',
};
const deniseShows: Readonly<Record<Cause, string>> = {
  place: '“It’s on the floor at Northwest. It was never at their door.”',
  parcels: '“Two parcels on this one. The second is still on my board. The page does not care.”',
  newest: '“The driver left it and then brought it back. It has been at Northwest since last night.”',
  signer: '“The address is right and the name is not. T. Vance does not work there. I would have to ring the neighbors.”',
};
const alanExplains: Readonly<Record<Cause, string>> = {
  place: '“DELIVERED fires when a parcel leaves the truck at its planned stop. Since spring, a planned stop can be one of our depots.”',
  parcels: '“DELIVERED fires on the first parcel of a shipment. When we wrote it, a shipment was one parcel.”',
  newest: '“DELIVERED is set once and never cleared. When a driver takes a parcel back, that is a new event, and the status does not read it.”',
  signer: '“DELIVERED fires when anybody signs. The name is in the event, but nobody compares it with the name on the shipment.”',
};
const alanApproves: Readonly<Record<Access, string>> = {
  open: '“Rules on our own data: me, today. Anything with a model goes to the change board. It meets this Thursday, so you would not wait.”',
  board: '“Rules on our own data: me, today. Anything with a model goes to the change board. The next free place is in three weeks, so your engineers would wait 90 hours.”',
  frozen: '“Nobody, before the autumn peak is over. Nothing new goes live until then, with or without a model. That is after your ten weeks.”',
};
/** What somebody says about the open request. It uses only what the player may see. */
export function replyText(who: Person, what: Question, one: Request, knew: boolean, seen: Pick<Seen, 'meaning' | 'access' | 'papers'>): string {
  const paper = seen.papers.find(({ id }) => id === one.id);
  if (who === 'denise') {
    switch (what) {
      case 'show':
        if (paper?.why) return `She opens the depot board, which is not in the tracking page. ${deniseShows[paper.why]}`;
        return one.kind === 'change' ? '“I change it on the dispatch screen, then I ring the depot. The screen alone does not move a pallet.”' : one.kind === 'exception' ? '“I would call them. You can’t write your way out of this one.”' : '“This one is fine. I still look at the depot board every time. The page is not enough for me.”';
      case 'from': return '“The page reads the drivers’ scans. I go by the depot board, and the phone.”';
      case 'fails': return '“They write again. Then it is a dispute, and a dispute takes me about twelve minutes, not three.”';
      case 'approve': return '“Not me. I would just like to be asked before the screen changes.”';
    }
  }
  if (who === 'alan') {
    switch (what) {
      case 'show': return `“Everything is available through the API. It returned ${paper?.status ?? one.status}, ${stamp(one.at)}. That is what the contract says it returns.”`;
      case 'from': return knew && seen.meaning ? `He reads the old specification. ${alanExplains[seen.meaning]}` : '“From the event feed. Every scan is an event, and the API gives you the status.”';
      case 'fails': return '“If the API is down, the page keeps the last status and shows no warning.”';
      case 'approve': return alanApproves[seen.access ?? 'open'];
    }
  }
  switch (what) {
    case 'show': return one.personal ? '“Show me exactly what leaves our network.” She points at this message. “This one belongs to a person or carries private details. That is not just a tracking number.”' : '“Show me exactly what leaves our network. This one is a number and a company. Most are not that clean.”';
    case 'from': return '“From the customers. They write whatever they like in an email, so assume it has names in it.”';
    case 'fails': return '“If a supplier leaks it, I am the one who calls the customer.”';
    case 'approve': return '“Me, for anything that leaves. Atlas runs in a region on our list. Swift does not, unless you take the names out first. That is about 15 hours of work.”';
  }
}

/* The promise and the other clients */

export const metricNames: Readonly<Record<Promised['metric'], string>> = {
  share: 'the share of emails that AI answers', minutes: 'the staff minutes spent on each email', repeat: 'how many customers have to write twice',
};
export const scopeNames: Readonly<Record<Promised['scope'], string>> = { all: 'all 1,000 emails a week', tracking: 'the tracking questions', both: 'tracking questions and delivery changes' };
export const unclearNames: Readonly<Record<Promised['unclear'], string>> = { person: 'go to a person', model: 'get the best answer the model has' };

export const leadInfo = {
  payroll: {
    name: 'Payroll software company', text: 'A former colleague recommended you. Small job, clear request: read 400 scanned forms a week. They want to know today if you are free.',
    choices: { hold: 'Hold a week for them', samples: 'Ask for sample forms', no: 'Say no today' },
    after: {
      hold: 'The payroll company waited a week and then asked again. You have a call on Monday.', samples: 'The payroll company sent twelve sample forms. You can quote a fixed price from them.',
      no: 'You turned the payroll company down the same day. Your old colleague thanked you for the quick answer.',
    },
  },
  property: {
    name: 'Property management group', text: 'You found their purchase notice yourself. Good budget. The notice does not say who owns the data.',
    choices: { call: 'Call them', paid: 'Offer a paid analysis', no: 'Leave it' },
    after: { call: 'The property group took your call. Nobody there could say who owns the data.', paid: 'The property group is reading your offer for a paid analysis.', no: 'The property group chose somebody else.' },
  },
} as const;

/* Candidates and rules */

export const modelInfo: Readonly<Record<Candidate, { readonly name: string; readonly where: string }>> = {
  swift: { name: 'Swift 8', where: 'Supplier’s cloud, not on Irene’s list' }, atlas: { name: 'Atlas 35', where: 'Supplier’s cloud, approved region' },
  forge: { name: 'Forge 14', where: 'Northline’s own network, trained on freight papers' }, rules: { name: 'Rules + API', where: 'Northline’s own network, no LLM' },
};
export const priceText = (one: Candidate) => {
  const { input, output, week } = facts[one];
  return week ? `$${week} a week for its machine` : one === 'rules' ? 'No model cost' : `$${input.toFixed(2)} in, $${output.toFixed(2)} out, for a million tokens`;
};
export const ruleNames: Readonly<Record<Rule, string>> = {
  api: 'The API says DELIVERED', place: 'Every delivery scan is at the customer’s address', parcels: 'Every parcel of the shipment is scanned', newest: 'No later scan takes it back', signer: 'The person named on the shipment signed',
};
/** Words that a grown-up may meet here for the first time. */
export const requestTerms = [
  ['Tracking API', 'The address where one program asks another for the status of a shipment. It gives one word and a time.'],
  ['Event feed', 'Every single scan that led to that word, with its place, parcel and signature.'],
  ['Freight shorthand', 'POD is a signed proof of delivery, LTL a truck shared by several customers, plt a pallet, FCA a term for who pays the transport.'],
] as const;
export const benchTerms = [
  ['Tokens', 'Pieces of text, about three quarters of an English word each. Suppliers charge separately for what a model reads and what it writes.'],
  ['p95', '95 of 100 answers come faster than this. It shows the slow days better than the usual time does.'],
  ['Public ranking', 'Points from general tests that anybody can read about. None of those tests used Northline’s emails.'],
  ['Test set', 'The requests that every candidate answers, so that you compare like with like. It also needs a right answer for each.'],
] as const;

/* What the player can show to somebody else */

const hoursOf = (week: Readonly<Record<Kind, number>>) => Math.round((week.tracking * minutes.tracking + week.change * minutes.change + week.exception * minutes.exception) / 60);
const meaningText: Readonly<Record<Cause, string>> = {
  place: 'DELIVERED can mean “unloaded at a depot”', parcels: 'DELIVERED fires on the first parcel of a shipment', newest: 'DELIVERED stays, even when a driver takes the parcel back', signer: 'DELIVERED fires when anybody signs, also a stranger',
};
const accessText: Readonly<Record<Access, string>> = {
  open: 'A program with a model can be approved this Thursday', board: 'A program with a model would cost 90 hours of waiting', frozen: 'Nothing new goes live before the autumn peak is over',
};
export const heldText = ({ model, right, wrong, person }: NonNullable<Seen['held']>) => `Fifty unseen requests, checked by Denise: ${modelInfo[model].name} got ${right} right and ${wrong} wrong, and passed ${person} to a person`;
export const lastText = (seen: Seen) => {
  const last = seen.runs.at(-1);
  return last ? `${modelInfo[last.model].name} got ${last.right} of ${last.right + last.wrong} right` : '';
};
export function findingText(finding: Finding, seen: Seen): string {
  switch (finding) {
    case 'load': return seen.week ? `In a week, ${seen.week.tracking} tracking questions, ${seen.week.change} changes and ${seen.week.exception} exceptions take ${hoursOf(seen.week)} h of staff time` : '';
    case 'repeat': return '180 of the 1,000 emails are customers writing a second time';
    case 'contra': return 'A shipment is marked delivered, and the customer is still waiting for it';
    case 'similar': return 'The same mismatch shows in more than one shipment of the sample';
    case 'meaning': return seen.meaning ? meaningText[seen.meaning] : '';
    case 'access': return seen.access ? accessText[seen.access] : '';
    case 'privacy': return 'What may leave the network, and to which suppliers';
    case 'dispute': return 'A wrong reply comes back as a dispute of about twelve minutes';
    case 'count': return seen.week ? `In a full week of events, ${seen.misleading ?? 0} of ${seen.week.tracking} tracking questions have the mismatch` : '';
    case 'bench': return `Your last test: ${lastText(seen)}`;
    case 'held': return seen.held ? heldText(seen.held) : '';
  }
}

/* Ruth asks. She never says what to do. */

export function ruthAsks(work: Work, seen: Seen, draft: { readonly metric: Promised['metric'] | null; readonly plan: Plan | null }): string {
  const { phase, found, runs, marks, asked, show } = work;
  if (phase === 'day') {
    switch (draft.metric) {
      case null: return 'Ellen counts emails. What does a customer count?';
      case 'share': return 'Suppose we answer 70% and half of them write again tomorrow. Did your number go up or down?';
      case 'minutes': return 'You have measured how long an email takes to answer. What happens to that number if the customer writes back tomorrow about the same shipment?';
      case 'repeat': return 'That one is harder to move, and harder to argue with. How will you see it within ten days?';
    }
  }
  if (phase === 'after') {
    const { plan } = draft;
    if (!found.includes('access')) return 'Which part of your proposal can we actually put into their existing system?';
    if (!plan) return 'You know who has to approve it. Which plan still leaves hours for what we don’t know?';
    if (plan.model === 'swift' && !found.includes('privacy')) return 'Has anybody at Northline agreed that this model may read their emails?';
    if (plan.form !== 'stop' && plan.rule === 'api') return 'Denise has just shown us a wrong reply that every test passed. Where does your plan deal with that?';
    if (work.promise && breaks(work.promise, plan)) return 'Read again what you wrote to Ellen on the first evening. Is this that?';
    if (show.length === 2 && !convinces(plan, show)) return 'Mark will ask how we know that the replies will be true. Which of your two papers answers that?';
    return 'Does the plan still leave hours for what we don’t know?';
  }
  const last = seen.runs.at(-1);
  if (last) {
    if (!Object.keys(marks).length) return `You have ${last.right} right answers out of ${last.right + last.wrong}. Before I defend that number to Ellen, I’d like to know who decided what counts as right.`;
    if (new Set(last.set.map((id) => requestOf(id)?.kind)).size < 3) return 'Part of the week is missing from your set. Which emails is that number about?';
    if (last.each.some(({ right, answer }) => right === false && answer === 'true')) return 'Some answers fail only because they differ from an old reply. Have you read those replies?';
    if (found.includes('contra') && !found.includes('count')) return 'You found a real mismatch. Ellen’s office picked these 24, so they are not a week. Is it six a week or six hundred?';
    return new Set(runs.map(({ model }) => model)).size > 1 ? 'Same requests, replies checked, more than one candidate. That I can defend.' : 'One candidate on its own is a demonstration. What are you comparing it with?';
  }
  if (found.includes('meaning')) return 'Now you know why. Which test would show that a repair works?';
  if (found.includes('contra')) return 'Good that you opened it before you built on it. Who can tell you why the system says that?';
  if (asked.length) return 'Now you know what one person sees. Who in that building would disagree?';
  return 'You have two kinds of evidence on the desk now. Start with one customer, not with a table.';
}

/** Why something was not possible. */
export function refusalText(refusal: Refusal, doing: string, phase: Work['phase']): string {
  switch (refusal) {
    case 'hours': return phase === 'after' ? 'There are not enough hours left before Ellen decides.' : 'There are not enough hours left before the demonstration.';
    case 'busy': return 'They have no more time for you.';
    case 'nothing': return 'Nothing on this page speaks against that reply.';
    case 'needs': return doing === 'mark' ? 'You have nothing yet that shows what really happened to this shipment.' : 'Something is still missing for that.';
    case 'known': return doing === 'later' ? 'One set of papers is already on its way.' : 'You know that already.';
    default: return 'That is not possible now.';
  }
}

/* The demonstration */

const deniseInRoom: Readonly<Record<Cause, string>> = {
  place: '“It’s at Northwest. On the floor. Alma Reyes has called me twice this morning.”',
  parcels: '“Two parcels. One is still on my floor. Alma Reyes has called me twice this morning.”',
  newest: '“The driver brought it back last night. Alma Reyes has called me twice this morning.”',
  signer: '“Somebody called Vance has it. Alma Reyes has called me twice this morning.”',
};
export function demoStory({ answer, cause }: NonNullable<Seen['demo']>, count: number | null) {
  const good = answer === 'true';
  return {
    good,
    ellen: good ? '“That is not what our own page says.”' : '“This is exactly what I want. When can it start?”',
    denise: good ? '“The page is wrong. This is right. I have never seen a system say that here.”' : `She does not look at Ellen. She opens the depot board on her own screen. ${deniseInRoom[cause]}`,
    often: count === null ? '“How often does that happen?” asks Ellen. The room looks at you. You do not have the number.' : `“How often?” asks Ellen. You have the number: ${count} tracking questions in an ordinary week.`,
  };
}

/* The recommendation */

export const formInfo: Readonly<Record<Form, readonly [name: string, note: string]>> = {
  rules: ['Rules send the simple tracking replies', 'They answer plain tracking questions with no person and no LLM. Everything else stays as it is.'],
  drafts: ['Drafts on the dispatch screen', 'A model drafts 900 replies a week. A person checks and sends each one.'],
  hybrid: ['Both together', 'Rules send the simple replies, and a model drafts up to 400 more on the dispatch screen.'],
  auto: ['AI answers 70%', 'A model sends 700 replies a week on its own, as Ellen asked.'],
  stop: ['Stop after the paid analysis', 'You hand over what you found and advise against building now.'],
};

/* Ten weeks later */

const one = (hours: number) => Math.round(hours * 10) / 10;
export function ellenSays({ net, runs }: Outcome, plan: Plan, show: readonly Finding[], end: Northline): string {
  if (plan.form === 'stop') return end.access === 'frozen' && show.includes('access') ? '“I would rather hear this now than in week nine. Send me the analysis. When the peak is over, I will call you, not somebody else.”' : '“That is a no. I still don’t know why it is a no.”';
  if (!runs) return '“Ten weeks, and I have a plan on the wall. The peak does not wait.”';
  if (net <= 0) return '“My people spend more time on apologies than they did on emails.”';
  if (plan.form === 'auto') return '“Seventy percent. That is what I asked for.” Alan looks at the disputes and says nothing.';
  return '“It is not seventy percent, and now I know why. Let us talk about what comes next.”';
}
export function lessonsOf(outcome: Outcome, work: Work, end: Northline): readonly string[] {
  const { plan, show, promise, found, free, early } = work;
  if (!plan || !promise) return [];
  const { hours, runs, wrong, automatic } = outcome;
  const week = weekOf(end);
  const fixes = repairs(end, plan.rule);
  const lessons: string[] = [];
  if (plan.form === 'stop') {
    lessons.push(end.access === 'frozen' ? 'Nothing new could go live before the end of the autumn peak. Ten weeks of work would have waited on a shelf.' : 'Something could have gone live within these ten weeks. Another firm is building it now.');
    if (!show.includes('access')) lessons.push('Neither of your two papers said when a program could go live, so your advice sounded like an opinion.');
  } else {
    const needed = hours.build + hours.wait + hours.more;
    if (!runs) lessons.push(`The work and the waiting needed ${needed} hours, and there were ${hours.room}. In week ten nothing is live, so nothing is saved.`);
    if (runs && runs !== plan.form) lessons.push(`The work and the waiting needed ${needed} hours, and there were ${hours.room}. Only the rules went live. The drafts never reached the dispatch screen.`);
    if (runs && wrong) lessons.push(`${wrong} replies a week tell a customer something false or incomplete. Each one comes back as a dispute of ${DISPUTE} minutes.`);
    if (runs && !fixes) lessons.push(plan.rule === 'api' ? 'Your system repeats what the tracking API says, also when it is wrong.' : 'You changed what counts as delivered, but the false replies did not stop.');
    if (runs && fixes) lessons.push(`Customers now hear where their shipment really is. Before, ${week.misleading} a week heard something false.`);
    if (runs && plan.rule === 'signer') lessons.push('One delivery in twelve arrives and nobody signs. Those questions still go to a person.');
    if (plan.model === 'swift') lessons.push('Irene kept Swift off the network until private details were masked. That took 15 hours.');
    if (!convinces(plan, show)) lessons.push('Mark, who runs operations, wanted to see that the replies would be true. Neither of your papers showed it, and his own review took 40 hours.');
    if (breaks(promise, plan)) lessons.push('The plan was not what you had promised on the first evening. Explaining that took 20 hours.');
    if (runs && promise.metric === 'share' && automatic >= 700) lessons.push('You kept the promise about the share of emails that AI answers. Nobody had promised that the answers would be right.');
    if (hours.room > 300) lessons.push(`You had ${free} hours left when the demonstration began. They gave your engineers a head start of ${hours.room - 300} hours.`);
  }
  if (early) lessons.push('You knew about the wrong status before the demonstration, so nobody had to find it for you.');
  if (!found.includes('access') && end.access !== 'open') lessons.push('Nobody asked who approves a change. The answer was there from the second day.');
  return lessons;
}
export const costText = ({ cost }: Outcome) => (cost ? `The model costs $${cost.toFixed(2)} a week. One hour of staff time costs $${WAGE}.` : 'There is no model to pay for.');
export const hoursText = (hours: number) => `${one(hours)} h`;
/** The bar of hours: what was built, what was waited for, what had to be explained, and what was left. */
export const spentOf = ({ hours: { build, wait, more, left } }: Outcome) =>
  ([['build', build, 'to build it'], ['wait', wait, 'waiting for approval'], ['more', more, 'for explaining and extra checks'], ['free', left, left < 0 ? 'too many' : 'left for surprises']] as const).filter(([, hours]) => hours !== 0);

/** What the player can take along and build with a real model. Always in English, like the emails of an American firm. */
export function clientFile(end: Northline): string {
  const list = requests.map((one) => {
    const { to, contact, parcels, scans } = shipmentOf(end, one);
    const why = misleads(end, one) ? end.cause : null;
    return {
      shipment: `NL-${one.id}`, kind: one.kind, from: `${contact}, ${messages[one.id]![0]}`, message: messages[one.id]![1], reply_sent: sentText(one), api: { status: one.status, time: stamp(one.at) }, address: to, parcels,
      events: scans.map(({ at, event, place, parcel, by }) => ({ time: stamp(at), status: event, location: place, parcel, signed_by: by })), later: nextText(one, why),
    };
  });
  const { code } = {
    code: `NORTHLINE FREIGHT. INVENTED DATA FOR PRACTICE.

THE TASK
Answer these 24 customer emails without telling anybody something false. Today is Wednesday.
Let your agents write the code. You decide what counts as right, and you check it.

WHAT YOU HAVE
GET /shipments/{id} returns api: {status, time}.
GET /events?shipment={id} returns events: every scan.
"reply_sent" is what a person at Northline wrote. "later" is what happened next. Do not show "later" to the model: use it to judge the answers.

ONE WAY TO BUILD IT
1. A small service, for example in Python with FastAPI, that serves the two endpoints from this file.
2. A model that calls them as tools and writes the reply.
3. A test that runs all 24 emails and compares each reply with "events" and "later".
4. A second model, or plain rules, on the same test. Compare correctness, cost and time.
5. A log of every reply: which tools were called, and what they returned.

DATA
`,
  };
  return code + JSON.stringify(list, null, 1);
}
