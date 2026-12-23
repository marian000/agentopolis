import { firmClients, isTested, kept, monthBill, bankAfter, type ClientBill, type FirmBill, type FirmClient, type FirmPlan, type Month, type MoveId } from '../sim/firm';
import type { PortraitInfo } from './contracts/contract';
import type { Story } from './frank-stories';
import type { Place } from './place';

/** Your own firm: three months, three clients, one bank account. All numbers are invented. */

export interface FirmClientInfo {
  readonly name: string;
  readonly wants: string;
  readonly pays: string;
  readonly improve: string;
  readonly means: string;
  /** What the new model does differently here. */
  readonly breaks: string;
}

export const firmInfo: Readonly<Record<FirmClient, FirmClientInfo>> = {
  nora: { name: 'Nora’s Bikes', wants: 'Answers about bikes and parts', pays: '350 a month', improve: 'Remember old answers', means: 'A cache: same question, paid once', breaks: 'It names prices from last year.' },
  hotel: { name: 'Harbor Hotel', wants: 'Room bookings', pays: '8 for each right answer', improve: 'Small model first', means: 'A router: large model for hard ones', breaks: 'It mixes up day and month.' },
  books: { name: 'Corner Books', wants: 'Prices and opening hours', pays: '240 a month', improve: 'Read prices with code', means: 'Fewer words go to the model', breaks: 'Its answers are so short that customers ask again.' },
};

export const monthInfo: Readonly<Record<Month, { readonly title: string; readonly now: string; readonly next: string; readonly quote: string }>> = {
  1: { title: 'Whom do you work for?', now: 'Three clients want an assistant. Building one and keeping it alive takes 1 hour a month each.', next: 'In month 2, Nora’s questions go from 40 to 100. In month 3 the old model is switched off, and moving takes 1 to 3 hours more per client.', quote: 'Everybody wants us! But we are one team, with six hours a month.' },
  2: { title: 'Nora is in the newspaper', now: 'Nora gets 100 questions this month. Frank has a quick job: 3 hours for 150 credits.', next: 'Next month every client has to move, 1 to 3 hours each. Tests can only be written while it still runs.', quote: 'Frank called. Quick money, he says. What do we leave undone?' },
  3: { title: 'The old model ends', now: 'The new model answers a little differently. If you only move, 1 answer in 4 is wrong.', next: 'Then three more months run with your decisions. The hotel grows to 80 questions, Nora to 120.', quote: 'We have to move everything this month. How do we know that it still works?' },
};

export const moveInfo: Readonly<Record<MoveId, { readonly name: string; readonly note: string }>> = {
  hope: { name: 'Move and hope', note: '1 in 4 wrong' },
  people: { name: 'Move, people check', note: '2 credits per answer, every month' },
  repair: { name: 'Move and repair', note: 'Tests show what broke' },
};
export const repairNote = (plan: FirmPlan, id: FirmClient) => (isTested(plan, id) ? 'Your tests show what broke' : 'No tests: guests find it, 1 in 8 wrong');

export const firmPortrait: PortraitInfo = { back: '#CDB6FF', shirt: '#FF5D47', skin: '#E8B48C', hair: '#6B3A1E', style: 'short' };

export const firmPlace: Place = {
  client: 'Your firm',
  portrait: firmPortrait,
  buildings: [
    { name: 'Nora’s Bikes', look: 'hall', about: '“I pay 350 a month. Is it a problem if more people ask?”' },
    { name: 'Harbor Hotel', look: 'tower', about: '“We pay 8 for each right answer. A wrong one is your problem.”' },
    { name: 'Corner Books', look: 'store', about: '“We are small, 20 questions a month. But we always pay on time.”' },
    { name: 'Model', look: 'large', about: 'Runs at another company. Every answer is a small bill, whether the client pays you more or not.' },
  ],
  shop: { name: 'Your firm', about: 'The team costs 300 credits a month, busy or not.' },
};

export const slotOf: Readonly<Record<FirmClient, 0 | 1 | 2>> = { nora: 0, hotel: 1, books: 2 };
export const MODEL_SLOT = 3;

const worst = (bills: readonly ClientBill[]) => [...bills].sort((a, b) => a.brings - b.brings)[0];

/** In month 3 nothing can be counted before every client has a move. */
export const isUndecided = (plan: FirmPlan, month: Month) => month === 3 && plan.signed.some((id) => plan.moves[id] === undefined);

/** What stands out before the month runs. It names the problem, not the way out. */
export function firmWarning(plan: FirmPlan, month: Month): Story {
  if (plan.signed.length === 0) return { tone: 'plain', title: 'Nobody has signed yet', text: 'The team costs 300 credits a month, with or without clients.' };
  if (isUndecided(plan, month)) return { tone: 'plain', title: 'Every client has to move', text: 'The old model stops for all of them in the same month.' };
  const bank = bankAfter(plan, month);
  if (bank < 0) return { tone: 'bad', title: 'This month ends below zero', text: `The bank would be at ${bank}. Nobody can be paid with that.`.replace('-', '−') };
  const { clients } = monthBill(plan, month);
  const low = worst(clients)!;
  if (low.brings < 0) return { tone: 'costly', title: `${firmInfo[low.id].name} costs you money`, text: `${low.questions} questions cost more than the client pays.` };
  if (clients.some(({ wrong }) => wrong > 0)) return { tone: 'costly', title: 'Somebody will get wrong answers', text: 'You will hear it from the client first.' };
  if (plan.signed.length === 3) return { tone: 'costly', title: 'Three hours are gone every month', text: 'Every system that runs needs an hour. Think about month 3.' };
  return { tone: 'plain', title: 'Nothing breaks this month', text: month === 3 ? 'And in three months, when more people ask?' : 'Is that because of your plan, or because nothing has changed yet?' };
}

export function monthStory(plan: FirmPlan, month: Month): Story {
  const { clients, total } = monthBill(plan, month);
  if (bankAfter(plan, month) < 0) return { tone: 'bad', title: 'The bank is empty', text: 'Your team was not paid. Change this month and run it again.' };
  const wrong = clients.filter((bill) => bill.wrong > 0).sort((a, b) => b.wrong - a.wrong)[0];
  if (wrong) return { tone: 'bad', title: `${firmInfo[wrong.id].name}: ${wrong.wrong} wrong answers`, text: `${firmInfo[wrong.id].breaks} You gave ${wrong.back} credits back.` };
  const low = worst(clients)!;
  if (low.brings < 0) return { tone: 'costly', title: `${firmInfo[low.id].name} is a loss`, text: `Everybody was happy with the answers. ${low.questions} of them cost ${low.model + low.people}, and the client paid ${low.income}.` };
  if (total < 0) return { tone: 'costly', title: 'Busy, and poorer than before', text: 'Every client brings something. Together it is less than the team costs.' };
  return { tone: 'good', title: 'A quiet month', text: 'Everybody got answers, and there is something left.' };
}

export function laterStory(plan: FirmPlan, bill: FirmBill): Story {
  const gone = plan.signed.filter((id) => !kept(plan).includes(id));
  if (gone.length) return { tone: 'bad', title: `${gone.map((id) => firmInfo[id].name).join(' and ')} left`, text: 'They got wrong answers in month 3 and did not ask for another month.' };
  if (bill.total < 0) return { tone: 'costly', title: 'You kept everybody, and lost money', text: 'Every client is happy. Look at which costs come back every month.' };
  const checked = plan.signed.filter((id) => plan.moves[id] === 'people');
  if (checked.length) return { tone: 'good', title: 'People and machines', text: `At ${checked.map((id) => firmInfo[id].name).join(' and ')} a person reads every answer. With ${checked.reduce((sum, id) => sum + firmClients[id].next, 0)} questions a month, that is a price you can pay.` };
  return { tone: 'good', title: 'It runs without you', text: 'The hours you spent in the first months still work for you.' };
}

export const firmQuestion = 'What does your system cost per client, and when does it start to earn money?';
export const firmSimplified = 'A real firm also has taxes, rent, sales and clients who pay late. A real model change breaks each system by a different amount. Here it is always 1 answer in 4.';
