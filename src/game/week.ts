import {
  adDay, customers, dayInfo, fixInfo, goal, money, quietWeek, REPLAY_HOURS, ruleInfo, snowDay, snowWeek, toolInfo, type Day,
} from '../levels/frank-week';
import { runBill, type Bill, type ToolId } from '../sim/bill';
import { FRANK_PER_DAY, openDesk, type DeskDay, type RuleId } from '../sim/desk';
import { releaseChange, type FixId, type Release, type TestId } from '../sim/release';

/** Everything the player decided in the three days. The results always follow from this. */
export interface WeekPlan {
  readonly rules: readonly RuleId[];
  readonly fix: FixId | null;
  readonly test: TestId;
  readonly replayed: boolean;
  readonly tools: readonly ToolId[];
}

export interface MoneyLine {
  readonly label: string;
  readonly amount: number;
}

export type Season = 'week' | 'snow';

const sum = (numbers: readonly number[]) => numbers.reduce((total, one) => total + one, 0);

export function hoursUsed(plan: WeekPlan, day: Day): number {
  switch (day) {
    case 1:
      return sum(plan.rules.map((rule) => ruleInfo[rule].hours));
    case 2:
      return (plan.replayed ? REPLAY_HOURS : 0) + (plan.fix ? fixInfo[plan.fix].hours : 0);
    case 3:
      return sum(plan.tools.map((tool) => toolInfo[tool].hours));
  }
}

export const hoursLeft = (plan: WeekPlan, day: Day) => dayInfo[day].hours - hoursUsed(plan, day);

export const deskOf = (plan: WeekPlan, season: Season): DeskDay =>
  openDesk(plan.rules, customers, season === 'snow' ? 2 : 1);

/** Cases a day Frank can still take, after the ones the cancel desk sends him. */
export const frankFree = (plan: WeekPlan, season: Season) =>
  Math.max(0, FRANK_PER_DAY - deskOf(plan, season).count.frank);

export function releaseOf(plan: WeekPlan, season: Season): Release {
  const { lostReplies, days } = season === 'snow' ? snowWeek : quietWeek;
  return releaseChange(plan.fix ?? 'none', plan.test, lostReplies, frankFree(plan, season) * days);
}

export const billOf = (plan: WeekPlan, season: Season): Bill => runBill(plan.tools, season === 'snow' ? snowDay : adDay);

/** Did the day end without harm? If not, Frank stops it and the player tries again. */
export function isSafe(plan: WeekPlan, day: Day): boolean {
  if (hoursLeft(plan, day) < 0) return false;
  switch (day) {
    case 1: {
      const { lost, leak } = deskOf(plan, 'week').count;
      return lost === 0 && leak === 0;
    }
    case 2:
      return plan.fix !== null && releaseOf(plan, 'week').doubles === 0;
    case 3: {
      const { cost, right } = billOf(plan, 'week');
      return cost <= goal.maxCost && right >= goal.minRight;
    }
  }
}

/** What the day did to the player's credits, without lines that change nothing. */
export function moneyFor(plan: WeekPlan, day: Day, season: Season): readonly MoneyLine[] {
  const lines: MoneyLine[] = [];
  const add = (label: string, amount: number) => amount !== 0 && lines.push({ label, amount });
  const people = (count: number) => (count === 1 ? '1 person waited' : `${count} people waited`);
  // Hours are sold once. The snow only shows what the same choices cost later.
  if (season === 'week') {
    const free = hoursLeft(plan, day);
    add(`${free} free ${free === 1 ? 'hour' : 'hours'} sold`, free * money.freeHour);
  }
  switch (day) {
    case 1: {
      const { waiting, count } = deskOf(plan, season);
      add(people(waiting), waiting * money.waiting);
      add(`${count.away} people sent away`, count.away * money.sentAway);
      break;
    }
    case 2: {
      const { checks, waiting } = releaseOf(plan, season);
      add(`${checks} cases checked by Frank`, checks * money.frankCheck);
      add(people(waiting), waiting * money.waiting);
      break;
    }
    case 3: {
      const { cost, unanswered } = billOf(plan, season);
      const saved = goal.maxCost - cost;
      add(saved >= 0 ? `Saved from the ${goal.maxCost} limit` : `Over the ${goal.maxCost} limit`, saved);
      add(`${unanswered} people got no answer`, unanswered * money.waiting);
    }
  }
  return lines;
}

export const total = (lines: readonly MoneyLine[]) => sum(lines.map(({ amount }) => amount));

/** Credits after the given days of the week. */
export const creditsAfter = (plan: WeekPlan, days: readonly Day[]) =>
  money.start + sum(days.map((day) => total(moneyFor(plan, day, 'week'))));

/** What the snow week adds or takes, on top of the first week. */
export const snowMoney = (plan: WeekPlan) => sum(([1, 2, 3] as const).map((day) => total(moneyFor(plan, day, 'snow'))));
