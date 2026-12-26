import { useState } from 'react';
import { closeMonth, planFirm, playLater, restartFirm, useGame } from '../../game/store';
import { firmInfo, firmPlace, firmPortrait, firmQuestion, firmSimplified, firmWarning, isUndecided, laterStory, monthInfo, monthStory, moveInfo, repairNote, slotOf } from '../../levels/firm';
import type { Story } from '../../levels/frank-stories';
import { firmScene } from '../../map/live';
import {
  bankAfter, bankLater, canRun, FIRM_CLIENTS, firmClients, IMPROVE_HOURS, JOB, monthBill, MOVES, moveHours, nextBill, START, TEAM_HOURS, teamHoursLeft, TEST_HOURS,
  type FirmBill, type FirmClient, type FirmPlan, type Month,
} from '../../sim/firm';
import { JobMap } from '../contracts/JobMap';
import { Portrait } from '../contracts/Portrait';
import { PlayFrame, Playing, useScene } from '../frank/DayFrame';
import { signed } from '../format';
import { Choice, LiveHead, Simplified } from '../live/LiveHead';
import { LinkButton } from '../parts';
import { NextStop } from '../road/NextStop';

type Shown = Month | 'later';

export function FirmScreen() {
  const { plan, closed, best } = useGame((game) => game.firm);
  const { scene, play, skip, clear } = useScene();
  const [phase, setPhase] = useState<'plan' | 'playing' | 'result'>(closed >= 3 ? 'result' : 'plan');
  // The month on the screen. After a result it stays until the player goes on.
  const [shown, setShown] = useState<Shown>(closed === 4 ? 'later' : closed === 3 ? 3 : ((closed + 1) as Month));
  const [place, setPlace] = useState<string | null>(null);
  const month: Month = shown === 'later' ? 3 : shown;
  const bill = shown === 'later' ? nextBill(plan) : monthBill(plan, month);
  const after = shown === 'later' ? bankLater(plan) : bankAfter(plan, month);
  const before = shown === 'later' ? bankAfter(plan, 3) : month === 1 ? START : bankAfter(plan, (month - 1) as Month);
  const isPaid = shown === 'later' || after >= 0;

  function run(next: Shown) {
    setShown(next);
    setPlace(null);
    setPhase('playing');
    play(next === 'later' ? firmScene(nextBill(plan).clients, 240) : firmScene(monthBill(plan, next).clients), () => {
      if (next === 'later') playLater();
      else closeMonth(next);
      setPhase('result');
    });
  }

  function goOn(next: Month) {
    clear();
    setPlace(null);
    setShown(next);
    setPhase('plan');
  }

  function story(): Story {
    if (place !== null) {
      const { name, about } = place === 'shop' ? firmPlace.shop : firmPlace.buildings[Number(place)]!;
      return { tone: 'plain', title: name, text: about };
    }
    if (phase === 'playing') return { tone: 'plain', title: shown === 'later' ? 'Three months later' : `Month ${month} is running`, text: 'Every truck is a bill from the model.' };
    if (phase === 'result') return shown === 'later' ? laterStory(plan, bill) : monthStory(plan, month);
    return firmWarning(plan, month);
  }

  const tags = Object.fromEntries(bill.clients.map(({ id, brings }) => [slotOf[id], brings < 0 ? `loses ${-brings}` : `brings ${brings}`]));

  return (
    <PlayFrame
      head={
        <LiveHead title={shown === 'later' ? 'Your firm: three months later' : `Month ${month}: ${monthInfo[month].title.toLowerCase().replace('nora', 'Nora')}`} here="#/firm">
          <span>
            Bank <b>{signed(phase === 'result' ? after : before)}</b>
          </span>
        </LiveHead>
      }
      face={<Portrait name="Sofia" look={firmPortrait} />}
      quote={shown === 'later' ? 'So this is what our decisions cost. Or what they earned!' : monthInfo[month].quote}
      story={story()}
      phase={`${phase}-${shown}`}
      trayLabel={phase === 'plan' ? 'Your month' : phase === 'playing' ? 'The month is running' : 'The bill'}
      forecast={
        shown === 'later' ? (
          <>
            <h2>What came</h2>
            <p>Nora has 120 questions a month, the hotel 80 and the bookshop 20. Nothing could be changed any more.</p>
          </>
        ) : (
          <>
            <h2>Now</h2>
            <p>{monthInfo[month].now}</p>
            <h2>Later</h2>
            <p>{monthInfo[month].next}</p>
          </>
        )
      }
      map={<JobMap contract={firmPlace} picked={[]} tags={phase === 'playing' || (phase === 'plan' && isUndecided(plan, month)) ? undefined : tags} chosen={place} onName={(name) => setPlace(name === place ? null : name)} scene={scene} />}
    >
      {phase === 'plan' ? (
        <MonthPlan plan={plan} month={month} after={after} onRun={() => run(month)} />
      ) : phase === 'playing' ? (
        <Playing title={shown === 'later' ? 'Three months later' : `Month ${month} is running`} text={`One truck is about ${shown === 'later' ? 240 : 70} credits for the model. A cross stands for wrong answers.`} onSkip={skip} />
      ) : (
        <div className="day-result firm-result">
          <Bill bill={bill} before={before} after={after} />
          <div>
            {shown === 'later' ? (
              <>
                <h2>Think about it</h2>
                <p>{firmQuestion}</p>
                <p>
                  Your records: <b>{signed(best.now ?? 0)}</b> after month 3, <b>{signed(best.later ?? 0)}</b> after six months.
                </p>
                <NextStop after="firm" />
                <Simplified text={firmSimplified} />
              </>
            ) : month === 3 && isPaid ? (
              <>
                <h2>Three months, one bank</h2>
                <p>
                  <b>New word: margin.</b> What a client brings after its own costs. The team is paid from all margins together. Will this still work in three months?
                </p>
              </>
            ) : isPaid ? (
              <>
                <h2>Month {month} is over</h2>
                <p>{monthInfo[month].next}</p>
              </>
            ) : (
              <>
                <h2>Below zero</h2>
                <p>Nothing is lost: change this month and run it again.</p>
              </>
            )}
            <div className="row">
              {!isPaid && <button type="button" className="button yellow" onClick={() => goOn(month)}>Change this month</button>}
              {isPaid && shown !== 'later' && month < 3 && <button type="button" className="button yellow" onClick={() => goOn((month + 1) as Month)}>Go to month {month + 1}</button>}
              {isPaid && shown === 3 && <button type="button" className="button yellow" onClick={() => run('later')}>Play three more months</button>}
              {(shown === 'later' || (!isPaid && month > 1)) && (
                <button type="button" className="button light-blue" onClick={() => { restartFirm(); goOn(1); }}>
                  Start again from month 1
                </button>
              )}
              {shown === 'later' && <LinkButton to="#/city">Your city</LinkButton>}
            </div>
          </div>
        </div>
      )}
    </PlayFrame>
  );
}

function MonthPlan({ plan, month, after, onRun }: { plan: FirmPlan; month: Month; after: number; onRun: () => void }) {
  const left = teamHoursLeft(plan, month);
  const fits = (next: FirmPlan) => teamHoursLeft(next, month) >= 0;
  /** A card that switches between two plans. It is closed when the hours do not allow it. */
  const card = (name: string, note: string, hours: number, on: boolean, next: FirmPlan) => (
    <Choice key={name} name={name} note={note} side={`${hours} h`} on={on} disabled={!on && !fits(next)} onClick={() => planFirm(next)} />
  );

  function sign(id: FirmClient): FirmPlan {
    if (!plan.signed.includes(id)) return { ...plan, signed: FIRM_CLIENTS.filter((one) => one === id || plan.signed.includes(one)) };
    const { [id]: _i, ...improved } = plan.improved;
    const { [id]: _t, ...tested } = plan.tested;
    return { ...plan, signed: plan.signed.filter((one) => one !== id), improved, tested };
  }
  function improve(id: FirmClient): FirmPlan {
    const { [id]: on, ...rest } = plan.improved;
    return { ...plan, improved: on ? rest : { ...rest, [id]: month } };
  }
  function test(id: FirmClient): FirmPlan {
    const { [id]: on, ...rest } = plan.tested;
    return { ...plan, tested: on ? rest : { ...rest, [id]: month as 1 | 2 } };
  }

  const clients = month === 1 ? FIRM_CLIENTS : plan.signed;
  return (
    <>
      <div className="firm-clients">
        {clients.map((id) => {
          const info = firmInfo[id];
          const isSigned = plan.signed.includes(id);
          const improvedIn = plan.improved[id];
          const testedIn = plan.tested[id];
          return (
            <section key={id} className={isSigned ? 'firm-client' : 'firm-client open'} aria-label={info.name}>
              <h2>{info.name}</h2>
              <p>
                Pays {info.pays}. {firmClients[id].questions[month - 1]} questions now, each costs you {improvedIn && improvedIn <= month ? firmClients[id].improvedCost : firmClients[id].cost}.
                {((improvedIn && improvedIn < month) || (testedIn && testedIn < month)) && (
                  <b> Done: {[improvedIn && improvedIn < month ? 'cheaper answers' : '', testedIn && testedIn < month ? 'tests' : ''].filter(Boolean).join(', ')}.</b>
                )}
              </p>
              {month === 1 && card(isSigned ? 'Signed' : 'Sign', info.wants, 1, isSigned, sign(id))}
              {isSigned && (improvedIn === undefined || improvedIn === month) && card(info.improve, `${info.means}. ${firmClients[id].cost} → ${firmClients[id].improvedCost}`, IMPROVE_HOURS, improvedIn === month, improve(id))}
              {isSigned && month < 3 && (testedIn === undefined || testedIn === month) && card('Write tests', '50 old questions with the right answers', TEST_HOURS, testedIn === month, test(id))}
              {month === 3 &&
                MOVES.map((move) => card(moveInfo[move].name, move === 'repair' ? repairNote(plan, id) : moveInfo[move].note, moveHours(plan, id, move), plan.moves[id] === move, { ...plan, moves: { ...plan.moves, [id]: move } }))}
            </section>
          );
        })}
        {month === 2 && (
          <section className="firm-client" aria-label="Frank">
            <h2>Frank</h2>
            <p>A new menu for his website, just once.</p>
            {card('Take the quick job', `+${JOB.pays} credits this month`, JOB.hours, plan.job, { ...plan, job: !plan.job })}
          </section>
        )}
      </div>
      <div className="firm-foot">
        <span>
          Hours left: <b>{left}</b> of {TEAM_HOURS}. Every system that runs takes 1.
        </span>
        <span>
          Bank after this month: {isUndecided(plan, month) ? 'first choose a move for every client' : <b className={after < 0 ? 'below' : undefined}>{signed(after)}</b>}
        </span>
        <button type="button" className="button yellow" disabled={!canRun(plan, month)} onClick={onRun}>
          Run month {month}
        </button>
      </div>
    </>
  );
}

function Bill({ bill, before, after }: { bill: FirmBill; before: number; after: number }) {
  const rows = [
    ['They pay', 'income', 1],
    ['Model', 'model', -1],
    ['People who check', 'people', -1],
    ['Given back', 'back', -1],
  ] as const;
  const sum = (key: 'income' | 'model' | 'people' | 'back' | 'brings') => bill.clients.reduce((all, one) => all + one[key], 0);
  return (
    <table className="evidence firm-bill">
      <thead>
        <tr>
          <th scope="col">The bill</th>
          {bill.clients.map(({ id }) => <th key={id} scope="col">{firmInfo[id].name}</th>)}
          <th scope="col">Your firm</th>
        </tr>
      </thead>
      <tbody>
        {rows.filter(([, key]) => key === 'income' || sum(key) > 0).map(([name, key, sign]) => (
          <tr key={key}>
            <th scope="row">{name}</th>
            {bill.clients.map((one) => <td key={one.id}>{signed(one[key] * sign || 0)}</td>)}
            <td>{signed(sum(key) * sign || 0)}</td>
          </tr>
        ))}
        <tr className="sum">
          <th scope="row">Brings</th>
          {bill.clients.map(({ id, brings }) => <td key={id}>{signed(brings)}</td>)}
          <td>{signed(sum('brings'))}</td>
        </tr>
        {bill.job > 0 && <Whole name="Frank’s job" span={bill.clients.length} amount={bill.job} />}
        <Whole name="Your team" span={bill.clients.length} amount={-bill.team} />
        <Whole name={`Bank, before ${signed(before)}`} span={bill.clients.length} amount={after} />
      </tbody>
    </table>
  );
}

const Whole = ({ name, span, amount }: { name: string; span: number; amount: number }) => (
  <tr>
    <th scope="row" colSpan={span + 1}>{name}</th>
    <td>{signed(amount)}</td>
  </tr>
);
