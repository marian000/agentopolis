/**
 * Three clients, one bank account and a team with six hours a month. Three months are played, then three more
 * run with the same decisions. Nothing here is random: everything that comes is announced.
 */

export const FIRM_CLIENTS = ['nora', 'hotel', 'books'] as const;
export type FirmClient = (typeof FIRM_CLIENTS)[number];
export const MONTHS = [1, 2, 3] as const;
export type Month = (typeof MONTHS)[number];

/** Month 3, when the old model is switched off: move and hope, let people check, or move and repair. */
export type MoveId = 'hope' | 'people' | 'repair';
export const MOVES: readonly MoveId[] = ['hope', 'people', 'repair'];

export interface FirmPlan {
  readonly signed: readonly FirmClient[];
  /** The month in which a system was made cheaper. */
  readonly improved: Readonly<Partial<Record<FirmClient, Month>>>;
  /** Tests are written while the old model still runs, in month 1 or 2. */
  readonly tested: Readonly<Partial<Record<FirmClient, 1 | 2>>>;
  /** Frank's quick job in month 2. */
  readonly job: boolean;
  readonly moves: Readonly<Partial<Record<FirmClient, MoveId>>>;
}

export const emptyPlan: FirmPlan = { signed: [], improved: {}, tested: {}, job: false, moves: {} };

export interface ClientRule {
  /** A fixed price for the month, or a price for each right answer. */
  readonly pays: { readonly month: number } | { readonly answer: number };
  readonly questions: readonly [number, number, number];
  /** Questions a month after the three months. */
  readonly next: number;
  readonly cost: number;
  readonly improvedCost: number;
}

export const firmClients: Readonly<Record<FirmClient, ClientRule>> = {
  nora: { pays: { month: 350 }, questions: [40, 100, 80], next: 120, cost: 5, improvedCost: 2 },
  hotel: { pays: { answer: 8 }, questions: [40, 40, 30], next: 80, cost: 5, improvedCost: 3 },
  books: { pays: { month: 240 }, questions: [20, 20, 20], next: 20, cost: 5, improvedCost: 4 },
};

export const START = 100;
export const TEAM = 300;
export const TEAM_HOURS = 6;
export const JOB = { hours: 3, pays: 150 } as const;
export const IMPROVE_HOURS = 2;
export const TEST_HOURS = 1;
/** A person looks at every answer before it leaves. */
export const CHECK = 2;
export const GIVE_BACK = 10;

export const isTested = ({ tested }: FirmPlan, id: FirmClient) => tested[id] !== undefined;
/** Without tests, clients have to find the mistakes, so the repair takes longer. */
export const moveHours = (plan: FirmPlan, id: FirmClient, move: MoveId) => (move === 'repair' ? (isTested(plan, id) ? 2 : 3) : 1);

export function hoursUsed(plan: FirmPlan, month: Month): number {
  const { signed, improved, tested, job, moves } = plan;
  const each = signed.map((id) => {
    const move = moves[id];
    return 1 + (improved[id] === month ? IMPROVE_HOURS : 0) + (tested[id] === month ? TEST_HOURS : 0) + (month === 3 && move ? moveHours(plan, id, move) : 0);
  });
  return each.reduce((sum, hours) => sum + hours, 0) + (month === 2 && job ? JOB.hours : 0);
}

export const teamHoursLeft = (plan: FirmPlan, month: Month) => TEAM_HOURS - hoursUsed(plan, month);

export interface ClientBill {
  readonly id: FirmClient;
  readonly questions: number;
  readonly wrong: number;
  readonly income: number;
  readonly model: number;
  readonly people: number;
  readonly back: number;
  /** What the client leaves after its own costs. The team is not in here. */
  readonly brings: number;
}

function billFor(id: FirmClient, questions: number, improved: boolean, wrong: number, checked: boolean): ClientBill {
  const { pays, cost, improvedCost } = firmClients[id];
  const income = 'month' in pays ? pays.month : pays.answer * (questions - wrong);
  const model = questions * (improved ? improvedCost : cost);
  const people = checked ? questions * CHECK : 0;
  const back = wrong * GIVE_BACK;
  return { id, questions, wrong, income, model, people, back, brings: income - model - people - back };
}

export function clientBill(plan: FirmPlan, id: FirmClient, month: Month): ClientBill {
  const questions = firmClients[id].questions[month - 1]!;
  const move = month === 3 ? (plan.moves[id] ?? 'hope') : null;
  const wrong = move === 'hope' ? Math.round(questions / 4) : move === 'repair' && !isTested(plan, id) ? Math.round(questions / 8) : 0;
  return billFor(id, questions, (plan.improved[id] ?? 9) <= month, wrong, move === 'people');
}

export interface FirmBill {
  readonly clients: readonly ClientBill[];
  readonly job: number;
  readonly team: number;
  readonly total: number;
}

const sumUp = (clients: readonly ClientBill[], job: number, team: number): FirmBill => ({
  clients, job, team, total: clients.reduce((sum, { brings }) => sum + brings, 0) + job - team,
});

export const monthBill = (plan: FirmPlan, month: Month) =>
  sumUp(plan.signed.map((id) => clientBill(plan, id, month)), month === 2 && plan.job ? JOB.pays : 0, TEAM);

/** Who stays after month 3. Nobody pays again for wrong answers. */
export const kept = ({ signed, moves }: FirmPlan) => signed.filter((id) => (moves[id] ?? 'hope') !== 'hope');

/** The three months after. People who check go on checking. */
export function nextBill(plan: FirmPlan): FirmBill {
  const clients = kept(plan).map((id) => {
    const month = billFor(id, firmClients[id].next, plan.improved[id] !== undefined, 0, plan.moves[id] === 'people');
    return { ...month, questions: 3 * month.questions, income: 3 * month.income, model: 3 * month.model, people: 3 * month.people, brings: 3 * month.brings };
  });
  return sumUp(clients, 0, 3 * TEAM);
}

export const bankAfter = (plan: FirmPlan, month: Month) =>
  MONTHS.filter((one) => one <= month).reduce((bank, one) => bank + monthBill(plan, one).total, START);

export const bankLater = (plan: FirmPlan) => bankAfter(plan, 3) + nextBill(plan).total;

export const canRun = (plan: FirmPlan, month: Month) =>
  plan.signed.length > 0 && teamHoursLeft(plan, month) >= 0 && (month < 3 || plan.signed.every((id) => plan.moves[id] !== undefined));
