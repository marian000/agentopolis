import { useEffect, useRef, useState } from 'react';
import { deskOf, hoursLeft } from '../../game/week';
import { planDay, useGame, watchRehearsal } from '../../game/store';
import { dayStory, visitStory, type Story } from '../../levels/frank-stories';
import { bookings, customerInfo, customers, dayInfo, ruleInfo, TESTS_PER_DAY } from '../../levels/frank-week';
import { deskScene, deskVisit } from '../../map/district';
import { FRANK_PER_DAY, visitDesk, type CustomerId, type RuleId } from '../../sim/desk';
import { DayFrame, DayResult, Hours, PlanCard, Playing, useDay, useScene } from '../frank/DayFrame';
import { DistrictMap } from '../frank/DistrictMap';
import type { Name } from '../frank/Stage';
import { switchItem } from '../parts';

const names: readonly Name[] = [
  { id: 'assistant', text: 'Assistant', at: [3.8, 1.6, 64] },
  { id: 'desk', text: 'Cancel desk', at: [6, 1.8, 46] },
  { id: 'list', text: 'Booking list', at: [8.5, 1.65, 38] },
  { id: 'office', text: 'Frank’s office', at: [3.2, 4.85, 32] },
  { id: 'garage', text: 'Garage', at: [6.9, 4.85, 50] },
];

const about: Readonly<Record<string, Story>> = {
  assistant: { tone: 'plain', title: 'The assistant', text: 'An AI that talks to Frank’s customers. It sends people who want to cancel to the desk.' },
  desk: { tone: 'plain', title: 'The cancel desk', text: 'Your agent built it overnight. It does what the rules say, and nothing you forgot to say.' },
  list: { tone: 'plain', title: 'The booking list', text: 'Every booking Frank has. The board in the corner shows six of them.' },
  office: { tone: 'plain', title: 'Frank’s office', text: `Frank can check ${FRANK_PER_DAY} cases a day by hand. After that, people wait.` },
  garage: { tone: 'plain', title: 'The garage', text: 'A cancelled slot is free for somebody else. A slot cancelled by mistake is an angry customer.' },
};

const ruleIds = Object.keys(ruleInfo) as RuleId[];
const customerIds = Object.keys(customerInfo) as CustomerId[];

export function DeskDay() {
  const { plan, seen, tests } = useGame((game) => game.frank);
  const { phase, start, finish, again } = useDay(1);
  const { scene, play, skip, clear } = useScene();
  const [customer, setCustomer] = useState<CustomerId | null>(null);
  const [arrived, setArrived] = useState(false);
  const [name, setName] = useState<string | null>(null);

  const left = hoursLeft(plan, 1);
  const testsLeft = TESTS_PER_DAY - tests[1];
  const keyFor = (id: CustomerId) => `${id}:${[...plan.rules].sort().join(',')}`;

  function rehearse(id: CustomerId) {
    watchRehearsal(1, keyFor(id));
    setName(null);
    setCustomer(id);
    setArrived(false);
    play(deskVisit(visitDesk(plan.rules, customers[id]).result), () => setArrived(true));
  }

  // The day opens with the accident Frank is calling about.
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || phase !== 'plan' || plan.rules.length > 0 || tests[1] > 0) return;
    opened.current = true;
    rehearse('emily');
  });

  function pick(rule: RuleId) {
    planDay(1, { rules: switchItem(plan.rules, rule, !plan.rules.includes(rule)) });
    setCustomer(null);
    setName(null);
    clear();
  }

  function openDesk() {
    setCustomer(null);
    setName(null);
    start();
    play(deskScene(deskOf(plan, 'week')), finish);
  }

  const visit = customer && visitDesk(plan.rules, customers[customer]);
  const gone = phase === 'plan' && visit && arrived ? visit.gone : [];

  const story: Story = name
    ? about[name]!
    : phase === 'result'
      ? dayStory(plan, 1)
      : phase === 'playing'
        ? { tone: 'plain', title: 'The desk is open', text: '40 people come today, about three in every car.' }
        : customer
          ? arrived
            ? visitStory(plan.rules, customer)
            : { tone: 'plain', title: `${customerInfo[customer].name} is on the way`, text: customer === 'emily' ? 'Emily has one booking, on Tuesday at 9:00. She types: “Cancel Tuesday, please.”' : `${customerInfo[customer].note}.` }
          : { tone: 'plain', title: 'The agent rebuilt the desk', text: 'Rehearse somebody to see what it does now.' };

  return (
    <DayFrame
      day={1}
      phase={phase}
      story={story}
      forecast={
        <>
          <h2>Tomorrow</h2>
          <p>40 people cancel: 12 for taxi firms, 6 with two bookings, 6 with a shared car. Frank can check {FRANK_PER_DAY}. Next week it snows and twice as many come.</p>
        </>
      }
      map={
        <DistrictMap label="Frank’s district: the assistant, the cancel desk with the booking board, Frank’s office and the garage" city="desk" names={names} chosen={name} onName={(id) => setName(id === name ? null : id)} scene={scene}>
          <ol className="board" aria-label="Booking board">
            {bookings.map(({ when, name: owner }, i) => (
              <li key={when} className={gone.includes(i) ? 'gone' : ''}>
                {gone.includes(i) ? (
                  <span>gone</span>
                ) : (
                  <>
                    <span>{when}</span>
                    <b>{owner}</b>
                  </>
                )}
              </li>
            ))}
          </ol>
        </DistrictMap>
      }
    >
      {phase === 'plan' && (
        <>
          <div className="tray-main">
            <div className="tray-title">
              <h2>Tell your agent the rules</h2>
              <Hours left={left} all={dayInfo[1].hours} />
            </div>
            <div className="plan-cards">
              {ruleIds.map((id) => {
                const on = plan.rules.includes(id);
                return <PlanCard key={id} name={ruleInfo[id].text} hours={ruleInfo[id].hours} on={on} disabled={!on && ruleInfo[id].hours > left} onClick={() => pick(id)} />;
              })}
            </div>
          </div>
          <div className="tray-side">
            <div className="tray-title">
              <h2>Rehearse a customer</h2>
              <span>
                Tests left: <b>{testsLeft}</b>
              </span>
            </div>
            <div className="rehearse">
              {customerIds.map((id) => {
                const old = seen.includes(keyFor(id));
                return (
                  <button key={id} type="button" aria-pressed={customer === id} disabled={!old && testsLeft < 1} onClick={() => rehearse(id)}>
                    <b>{customerInfo[id].name}</b>
                    <small>{old ? 'Seen, watch again for free' : customerInfo[id].note}</small>
                  </button>
                );
              })}
            </div>
            <button type="button" className="button yellow" onClick={openDesk}>
              Open the desk tomorrow
            </button>
          </div>
        </>
      )}
      {phase === 'playing' && <Playing text="Watch the desk. A tick means the right booking was cancelled." onSkip={skip} />}
      {phase === 'result' && <DayResult day={1} onAgain={() => { clear(); again(); }} />}
    </DayFrame>
  );
}
