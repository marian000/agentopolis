import { billOf, deskOf, frankFree, isSafe, releaseOf, type Season, type WeekPlan } from '../game/week';
import { answerQuestion, type QuestionId, type ToolId } from '../sim/bill';
import { visitDesk, type CustomerId, type RuleId } from '../sim/desk';
import { testNotices } from '../sim/release';
import { customerInfo, customers, fixInfo, goal, ruleInfo, snowWeek, toolInfo, type Day } from './frank-week';

/** What the game says about the player's choices at Frank's. It names the problem, never the solution. */

export type Tone = 'good' | 'costly' | 'bad' | 'plain';

export interface Story {
  readonly tone: Tone;
  readonly title: string;
  readonly text: string;
}

const people = (count: number) => (count === 1 ? '1 person' : `${count} people`);

export function visitStory(rules: readonly RuleId[], id: CustomerId): Story {
  const { name } = customerInfo[id];
  const { result, gone } = visitDesk(rules, customers[id]);
  switch (result) {
    case 'right':
      return {
        tone: 'good',
        title: `${name} got it right`,
        text: rules.includes('confirm')
          ? 'One booking cancelled. Everybody presses “yes” without reading, so the visit only gets longer.'
          : 'One booking cancelled. The others are still there.',
      };
    case 'frank':
      return { tone: 'costly', title: `${name} got it right, with Frank’s help`, text: 'The desk was not sure, so Frank picked the booking by hand.' };
    case 'away':
      return {
        tone: 'bad',
        title: `${name} was sent away`,
        text: customers[id].hasNumber
          ? 'The booking is in a driver’s name, so the desk says it belongs to somebody else.'
          : 'No receipt, no booking number. The booking stays, and nobody else can use the slot.',
      };
    case 'leak':
      return { tone: 'bad', title: `${name} saw other people’s bookings`, text: 'The desk asked “which one?” and read out names that are not theirs to know.' };
    case 'lost':
      return {
        tone: 'bad',
        title: `${gone.length} bookings disappeared`,
        text: id === 'rosa' && rules.includes('car') ? 'Rosa shares the car with Leo. His booking went too.' : `${name} wanted to cancel only one.`,
      };
  }
}

export function questionStory(tools: readonly ToolId[], question: QuestionId): Story {
  const { from, cost, result } = answerQuestion(tools, question);
  const source = { cache: 'The cache', 'small-model': 'The small model', 'large-model': 'The large model' }[from];
  const price = cost === 0 ? 'for free' : `for ${cost} ${cost === 1 ? 'credit' : 'credits'}`;
  switch (result) {
    case 'late':
      return { tone: 'bad', title: 'Cheap, and too late', text: `${source} answers tomorrow, ${price}. By then this person has called another garage.` };
    case 'old':
      return { tone: 'bad', title: 'That was the old price', text: 'The cache does not know that noon has passed. Fast, free and wrong.' };
    case 'right':
      return {
        tone: from === 'large-model' && question !== 'hard' ? 'costly' : 'good',
        title: `Answered ${price}`,
        text:
          from === 'cache'
            ? 'Somebody asked this before, so no model had to work.'
            : from === 'small-model'
              ? 'The small model read the price from today’s list.'
              : question === 'hard'
                ? 'The large model had to think about this one.'
                : 'The large model did a very easy job.',
      };
  }
}

/** Bookings the garage has for Emily after the lost reply. */
const bookingsAfter = ({ fix }: WeekPlan) => (fix === null || fix === 'none' ? 2 : 1);

export const agentReport = (plan: WeekPlan) =>
  testNotices(plan.test, bookingsAfter(plan)) ? '“31 of 32 tests pass. test_retry fails.”' : '“Done. All 32 tests pass.”';

/** Both tests watch the same accident, with the fix the player has chosen. */
export function replayStory(plan: WeekPlan): Story {
  const bookings = bookingsAfter(plan);
  const says = (failed: boolean) => (failed ? '“failed”' : '“passed”');
  const [old, now] = [testNotices('old', bookings), testNotices('new', bookings)];
  return old === now
    ? { tone: 'good', title: 'One booking, one car', text: 'Both tests say “passed”. With this fix they agree.' }
    : { tone: 'costly', title: 'Same accident, two answers', text: `Two cars arrive. The old test says ${says(old)}, the new one says ${says(now)}. Which one would Frank trust?` };
}

export function dayStory(plan: WeekPlan, day: Day): Story {
  const safe = isSafe(plan, day);
  switch (day) {
    case 1: {
      const { count, waiting } = deskOf(plan, 'week');
      if (count.leak) return { tone: 'bad', title: 'Frank closed the desk', text: `${people(count.leak)} heard names from other bookings. No profit is worth that.` };
      if (count.lost) return { tone: 'bad', title: 'Frank closed the desk', text: `${people(count.lost)} cancelled more than they wanted.` };
      if (waiting || count.away) {
        const parts = [waiting && `${people(waiting)} must come back tomorrow`, count.away && `${people(count.away)} got no help`].filter(Boolean);
        return { tone: 'costly', title: 'Nobody lost a booking', text: `But ${parts.join(', and ')}.` };
      }
      return {
        tone: 'good',
        title: '40 customers, 40 right answers',
        text: count.frank ? `Frank checked ${count.frank} cases himself. His day is full.` : 'Frank did not have to check anything. You trust taxi firms with their drivers’ bookings.',
      };
    }
    case 2: {
      const { doubles, checks, waiting } = releaseOf(plan, 'week');
      if (!safe && plan.fix !== null && plan.fix !== 'none') {
        return { tone: 'bad', title: 'It broke again on Friday', text: `The agent changed this code once more and your fix got lost. ${doubles} double bookings, and all 32 tests still passed.` };
      }
      if (!safe) return { tone: 'bad', title: `${doubles} double bookings in one week`, text: 'Frank had to call every one of them and say sorry.' };
      if (checks) {
        return {
          tone: waiting ? 'costly' : 'good',
          title: 'One car for each slot',
          text: `Frank checked ${checks} unclear cases.${waiting ? ` The cancel desk already fills his day, so ${people(waiting)} had to wait.` : ' He had time for them.'}`,
        };
      }
      return { tone: 'good', title: 'One car for each slot', text: 'The list refused every second copy. Nobody had to check anything.' };
    }
    case 3: {
      const { cost, right, old, late, unanswered } = billOf(plan, 'week');
      if (late) return { tone: 'bad', title: 'Cheap, and too late', text: 'The answers come tomorrow. By then people have called another garage.' };
      if (unanswered) return { tone: 'bad', title: `${unanswered} people got no answer`, text: 'The limit protects the money, not the customers. The trucks are still waiting.' };
      if (old) return { tone: 'bad', title: `${old} people got the old price`, text: `The bill is only ${cost}, but Frank has to honor every price he gave.` };
      if (cost > goal.maxCost) return { tone: 'bad', title: `The bill is ${cost.toLocaleString('en-US')}`, text: 'Four easy questions, asked 80 times, and the large model answered every one.' };
      return { tone: 'good', title: `${right} right answers for ${cost} credits`, text: plan.tools.includes('cache') ? 'The same four questions stop at the cache.' : 'Every question finds its own road.' };
    }
  }
}

/** The three columns of the week report. */
export function weekRow(plan: WeekPlan, day: Day, season: Season): { readonly decided: string; readonly happened: string; readonly think: string } {
  const snow = season === 'snow';
  const list = (texts: readonly string[]) => (texts.length ? texts.join('. ') : 'Nothing');
  if (day === 1) {
    const { count, waiting } = deskOf(plan, season);
    return {
      decided: list(plan.rules.map((rule) => ruleInfo[rule].text)),
      happened: [
        count.frank ? `${count.frank} cases a day went to Frank` : 'No case went to Frank',
        waiting ? `${people(waiting)} had to wait` : 'nobody had to wait',
        ...(count.away ? [`${people(count.away)} were sent away`] : []),
      ].join(', ') + '.',
      think: snow
        ? waiting
          ? 'Twice as many people came, but there is only one Frank. Which cases could the desk decide alone?'
          : 'The desk took twice as many people without help. That is what your hours bought.'
        : count.frank
          ? 'What if twice as many people come? There is only one Frank.'
          : 'You used many hours here. Could Frank’s own time replace some of them?',
    };
  }
  if (day === 2) {
    const { checks, waiting } = releaseOf(plan, season);
    return {
      decided: `${fixInfo[plan.fix ?? 'none'].name}. The ${plan.test} test stays`,
      happened: checks ? `${checks} unclear cases went to Frank${waiting ? `, and ${people(waiting)} had to wait` : ''}.` : 'No double bookings, and nobody had to check.',
      think: snow
        ? checks
          ? 'Every lost answer needed a person. Could the program make these cases impossible?'
          : 'More lost answers, and no extra work. Some fixes cost once, others cost every time.'
        : checks
          ? `How many cases can Frank take when it snows? The forecast says about ${snowWeek.lostReplies}.`
          : 'It took most of your hours. Was that too much for a quiet week?',
    };
  }
  const { cost, right, unanswered } = billOf(plan, season);
  return {
    decided: list(plan.tools.map((tool) => toolInfo[tool].name)),
    happened: `${right} right answers for ${cost} credits.${unanswered ? ` ${people(unanswered)} got no answer.` : ''}`,
    think: snow
      ? plan.tools.includes('cache')
        ? 'People asked new things, so the cache was often empty. What helps with an easy question nobody asked before?'
        : 'An easy question costs the same, new or old. That is why the bill did not move.'
      : plan.tools.includes('cache')
        ? 'A cache lives from repeated questions. What if people start asking different ones?'
        : 'Every easy question still costs a little. What if they are all the same?',
  };
}

export const frankTime = (plan: WeekPlan) => {
  const free = frankFree(plan, 'week');
  return free === 0
    ? 'Frank’s day is already full with your cancel desk.'
    : `Frank can still check ${free} cases a day.`;
};
