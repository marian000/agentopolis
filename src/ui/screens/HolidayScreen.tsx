import { useEffect, useRef, useState } from 'react';
import { holidayIdeas, holidayOf, isExample } from '../../game/holiday';
import { decideHoliday, nextHoliday, useGame, type HolidayWork } from '../../game/store';
import { dayNames, dayText, dealInfo, guestText, handNames, holidaySimplified, holidayStory, recordText, samSays, signs, truthText, sortInfo, WEEKDAYS } from '../../levels/holiday';
import { noraLook, shopInfo } from '../../levels/weeks';
import { stepsOf } from '../../map/holiday';
import {
  apply, AWAY, awayWeek, BACK, checkHours, DAY_KINDS, DAYS, dayBefore, dealHours, DEALS, guests, HAND_HOURS, HANDS, LOOK_HOURS, PREPARE, rehearsals, rehearse, REHEARSE_HOURS, SAM_HOURS, SAM_MINUTES, SAM_PAY, SORTS, STOLEN_COST,
  type DayResult, type Holiday, type HolidayResult, type Sort, type Step,
} from '../../sim/holiday';
import { ODD_PAY, type Firm, type Shop } from '../../sim/weeks';
import frank from '../art/frank.svg';
import { prefersReducedMotion } from '../browser';
import { Portrait } from '../contracts/Portrait';
import { Help, HintsUsed } from '../help/Help';
import { Lake } from '../holiday/Lake';
import { Office } from '../holiday/Office';
import { Simplified } from '../live/LiveHead';
import { LinkButton } from '../parts';

const dollars = (amount: number) => (amount < 0 ? `−$${-amount}` : `$${amount}`);
/** Milliseconds for one request: when the player watches one day, and in the week away. */
const PACE = 520;
const PACE_AWAY = 260;
/** Rehearsals in the notes. */
const NOTES = 3;

interface PartProps {
  work: HolidayWork;
  firm: Firm;
  holiday: Holiday;
}

export function HolidayScreen() {
  const work = useGame((game) => game.holiday);
  const { firm, holiday, result } = holidayOf(work);
  /** The five days are played only once by themselves. */
  const [isBack, setBack] = useState(false);
  const { away } = holiday;
  const phase = result ? 'end' : away === null ? 'prepare' : isBack ? 'back' : 'away';
  const props = { work, firm, holiday };
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);
  function again(same: boolean) {
    nextHoliday(same);
    setBack(false);
  }
  return (
    <div className="day morning weeks holiday">
      <header className="day-head">
        <h1>{{ prepare: 'The holiday', away: 'You are at the lake', back: 'Back in the office', end: 'The end of chapter 1' }[phase]}</h1>
        <div className="weeks-money">
          <span>Week <b>{{ prepare: PREPARE, away: AWAY, back: BACK, end: 12 }[phase]}</b></span>
          {phase === 'prepare' && <span>Hours before you leave <b>{holiday.hours}</b></span>}
        </div>
        <nav aria-label="More screens">
          <a href="#/codex">Codex</a>
          <a href="#/city">Your city</a>
        </nav>
      </header>
      {phase === 'prepare' && <Prepare key={work.run} {...props} />}
      {phase === 'away' && <Away {...props} onBack={() => setBack(true)} />}
      {phase === 'back' && <Back {...props} />}
      {result && <End {...props} result={result} onAgain={again} />}
    </div>
  );
}

const Face = ({ shop }: { shop: Shop }) => (shop === 'frank' ? <img src={frank} alt="Frank" /> : <Portrait name="Nora" look={noraLook} />);

/** Lets a number of steps go by, one after the other. */
function useSteps(length: number, pace: number, startsAt: number, runs: boolean) {
  const [now, setNow] = useState(startsAt);
  const [isPlaying, setPlaying] = useState(runs);
  useEffect(() => {
    if (!isPlaying) return;
    if (now >= length) return setPlaying(false);
    const timer = setTimeout(() => setNow(now + 1), pace);
    return () => clearTimeout(timer);
  }, [isPlaying, now, length, pace]);
  return {
    now, isPlaying,
    play: () => {
      if (prefersReducedMotion()) return setNow(length);
      setNow(0);
      setPlaying(true);
    },
    end: () => {
      setPlaying(false);
      setNow(length);
    },
  };
}

/* Week 7 */

function Prepare({ work, firm, holiday }: PartProps) {
  const { shop, trouble, looked, handover, rehearsal, hours, minutes } = holiday;
  const { sam, hands, deals } = handover;
  const [isPacking, setPacking] = useState(work.steps.some((step) => step.do !== 'look'));
  const [scene, setScene] = useState<'before' | 'rehearsal' | null>(rehearsal ? 'rehearsal' : looked ? 'before' : null);
  const isBefore = scene === 'before' && looked;
  const day: DayResult | null = isBefore ? dayBefore() : scene === 'rehearsal' && rehearsal ? rehearse(holiday, rehearsal) : null;
  const length = day ? stepsOf(day) : 0;
  const steps = useSteps(length, PACE, length, false);
  const isOver = steps.now >= length;
  // A new scene starts from the beginning.
  const started = useRef(0);
  const [starts, setStarts] = useState(0);
  useEffect(() => {
    if (starts === started.current) return;
    started.current = starts;
    steps.play();
  }, [starts, steps]);

  const can = (step: Step) => apply(holiday, step) !== null;
  function watchBefore() {
    if (!looked) decideHoliday({ do: 'look' });
    setScene('before');
    setStarts(starts + 1);
  }
  function rehearseDay(kind: (typeof DAY_KINDS)[number]) {
    if (rehearsal !== kind) decideHoliday({ do: 'rehearse', day: kind });
    setScene('rehearsal');
    setStarts(starts + 1);
  }
  const change = (step: Step) => {
    decideHoliday(step);
    steps.end();
  };
  const yours = dayBefore().done.filter(({ by }) => by === 'you');
  const notes = rehearsals(work.run, firm, work.steps);
  const { person } = shopInfo[shop];
  const sort = (one: Sort) => yours.filter(({ task }) => task.sort === one).length;

  return (
    <>
      <section className="day-map" aria-label="Your office" data-tour="office">
        <Office day={day} now={steps.now} pace={PACE} isHere={isBefore || !isPacking} hasSam={sam && !isBefore} isKnown sign={looked ? { trouble, name: signs[trouble].name } : null} />
        <div className="corner holiday-notes">
          {isPacking ? (
            <>
              {looked && <p className="holiday-sign">{signs[trouble].text[shop]}</p>}
              <h2>Your rehearsals</h2>
              {notes.length === 0 ? <p>None yet. Nobody knows what happens without you.</p> : (
                <ul className="morning-notes">
                  {notes.slice(-NOTES).map(({ kind, result }, i) => <li key={i}><b><span>{dayNames[kind]}</span>:</b> {i === Math.min(NOTES, notes.length) - 1 && !isOver && scene === 'rehearsal' ? 'Watch.' : dayText(result)}</li>)}
                </ul>
              )}
            </>
          ) : (
            <>
              <div className="row">
                <Face shop={shop} />
                <p>“You go away for a week? And who do I call?”</p>
              </div>
              <p>Since last week your system also answers the customers of {person}, and prepares orders and refunds.</p>
              {isExample(work) && <p><b>An example:</b> your own firm has no client who needs somebody. So here you look after Nora.</p>}
            </>
          )}
        </div>
        {looked && !isPacking && isOver && (
          <div className="corner morning-side">
            <h2>{signs[trouble].name} on the wall</h2>
            <p>{signs[trouble].text[shop]}</p>
          </div>
        )}
        <Help key={String(isPacking)} tour={isPacking ? 'holiday' : undefined} puzzle="holiday" picked={holidayIdeas(work)} signals={{}} />
      </section>
      {!isPacking ? (
        <section className="tray morning-tray" aria-label="Monday">
          <p aria-live="polite">
            {looked && isOver ? <b>{yours.length} of {dayBefore().done.length} requests came to your desk: {sort('unclear')} unclear questions, and {sort('money')} times money. Nobody ever wrote that down.</b> : <b>You leave on Monday, for five days. The lake has no signal. What do you really do here all day?</b>}
          </p>
          <div className="row">
            <button type="button" className={looked ? 'button pale' : 'button yellow'} disabled={!looked && !can({ do: 'look' })} onClick={watchBefore}>{looked ? 'Watch again' : `Watch yesterday, ${LOOK_HOURS} h`}</button>
            <button type="button" className={looked ? 'button yellow' : 'button pale'} onClick={() => { steps.end(); setScene(null); setPacking(true); }}>{looked ? 'Hand it over' : 'Hand it over without looking'}</button>
          </div>
        </section>
      ) : (
        <section className="tray holiday-tray" aria-label="The handover">
          <div data-tour="hands">
            <h2>While you are away</h2>
            {SORTS.map((one) => (
              <div key={one} className="holiday-hand" role="group" aria-label={sortInfo[shop][one].name}>
                <span><i className={`paper-${one}`} /> <b>{sortInfo[shop][one].name}</b> <small>{sortInfo[shop][one].note}</small></span>
                <div className="chips">
                  {HANDS.map((hand) => (
                    <button key={hand} type="button" aria-pressed={hands[one] === hand} disabled={hands[one] !== hand && !can({ do: 'hand', sort: one, to: hand })} onClick={() => change({ do: 'hand', sort: one, to: hand })}>
                      {handNames[hand]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {sam ? <p>A change takes {HAND_HOURS} h. Sam has {minutes} minutes a day. {minutes < SAM_MINUTES && 'The care that you promised needs the rest.'}</p> : (
              <div className="row">
                <button type="button" className="button yellow" disabled={!can({ do: 'hire' })} onClick={() => change({ do: 'hire' })}>Ask Sam, {SAM_HOURS} h and ${SAM_PAY}</button>
                <p>Sam can stand in for {SAM_MINUTES / 60} hours a day.</p>
              </div>
            )}
          </div>
          <div data-tour="deals">
            <h2>What you agree on</h2>
            <div className="holiday-deals">
              {DEALS.map((deal) => {
                const isOn = deals.includes(deal);
                const step: Step = { do: isOn ? 'drop' : 'agree', deal };
                return (
                  <button key={deal} type="button" className="plan-card" aria-pressed={isOn} disabled={!can(step)} onClick={() => change(step)}>
                    <span><b>{dealInfo[deal].name}</b><small>{dealInfo[deal].note}</small></span>
                    <b className="hours">{isOn ? 'Yes' : `${dealHours[deal]} h`}</b>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <div className="stack" data-tour="rehearse">
              <h2>Rehearse a day, {REHEARSE_HOURS} h</h2>
              <div className="chips">
                {DAY_KINDS.map((kind) => (
                  <button key={kind} type="button" aria-pressed={rehearsal === kind} disabled={rehearsal !== kind && !can({ do: 'rehearse', day: kind })} onClick={() => rehearseDay(kind)}>{dayNames[kind]}</button>
                ))}
              </div>
              <p role="status">{scene === 'rehearsal' && day ? (isOver ? <b>{dayText(day)}</b> : 'You stay out of it. Watch where the papers go.') : notes.length ? 'You changed something. How does it go now?' : hours < REHEARSE_HOURS ? 'No hours left.' : 'You sit there and may not help.'}</p>
            </div>
            <div className="row" data-tour="go">
              <button type="button" className="button yellow" onClick={() => decideHoliday({ do: 'leave' })}>Leave for the lake</button>
              <button type="button" className="button pale" onClick={() => decideHoliday({ do: 'close' })}>Close for a week</button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/* Week 8 */

function Away({ holiday, onBack }: PartProps & { onBack: () => void }) {
  const { handover: { sam } } = holiday;
  const days = awayWeek(holiday);
  const lengths = days.map(stepsOf);
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const isStill = prefersReducedMotion();
  const steps = useSteps(total, PACE_AWAY, isStill ? total : 0, !isStill);
  let index = 0;
  let now = steps.now;
  while (index < DAYS - 1 && now >= lengths[index]!) now -= lengths[index++]!;
  const isOver = steps.now >= total;
  const waiting = days.slice(0, index).reduce((sum, { done }) => sum + done.filter(({ fate, by }) => fate === 'waits' && by === 'you').length, 0);
  const guest = guestText(days, index);
  return (
    <>
      <section className="day-map" aria-label="Your office">
        <Office key={index} day={days[index]!} now={now} pace={PACE_AWAY} hasSam={sam} waiting={waiting} />
        <div className="corner holiday-notes holiday-lake">
          <Lake />
          <p><b>No signal.</b> You cannot see this, and you cannot change it.</p>
        </div>
        {guest && (
          <div className="corner morning-side" aria-live="polite">
            <h2>Out on the street</h2>
            <p>{guest}</p>
          </div>
        )}
      </section>
      <section className="tray morning-tray" aria-label="The week">
        <ol className="holiday-days">
          {WEEKDAYS.map((name, i) => <li key={name} className={i < index || isOver ? 'over' : undefined} aria-current={i === index && !isOver ? 'step' : undefined}>{name}</li>)}
        </ol>
        <div className="row">
          <p><b>{isOver ? 'The week is over. You drive home.' : 'From the door, a wrong answer looks like a right one.'}</b></p>
          {isOver ? <button type="button" className="button yellow" onClick={onBack}>Open the office</button> : <button type="button" className="button pale" onClick={steps.end}>Skip to Friday evening</button>}
        </div>
      </section>
    </>
  );
}

/* Week 9 */

function Back({ holiday }: PartProps) {
  const days = awayWeek(holiday);
  const record = recordText(holiday, days);
  const { you, sent } = days.flatMap(({ done }) => done).reduce((sum, { fate, by }) => ({ you: sum.you + (fate === 'waits' && by === 'you' ? 1 : 0), sent: sum.sent + (fate !== 'waits' && fate !== 'lost' ? 1 : 0) }), { you: 0, sent: 0 });
  const hours = checkHours(holiday);
  return (
    <div className="morning-page">
      <section className="card">
        <h2>What you find on Monday</h2>
        <dl className="weeks-lines">
          <div><dt>Answered while you were away</dt><dd>{sent}</dd></div>
          <div><dt>On your desk</dt><dd>{you}</dd></div>
        </dl>
        <p><b><span>{holiday.handover.sam ? 'Sam' : 'From next door'}</span>:</b> “{samSays(holiday, days)}”</p>
        <h2>The record</h2>
        {record.length ? <ul className="morning-notes">{record.map((line) => <li key={line}>{line}</li>)}</ul> : <p>Nobody kept one. You see how many answers went out, and not who read them or which price list they came from.</p>}
        {record.length > 0 && <p><b>A record is only worth something if somebody reads it.</b> You just did.</p>}
      </section>
      <section className="card">
        <h2>What do you do first?</h2>
        <p>The system runs, the phone is quiet, and new requests are coming in. You can go on as before. Or you go through the week first, and look at what the system reads today.</p>
        <div className="stack">
          <button type="button" className="plan-card" onClick={() => decideHoliday({ do: 'back', first: 'on' })}>
            <span><b>Go on as before</b><small>It worked for a week</small></span>
            <b className="hours">0 h</b>
          </button>
          <button type="button" className="plan-card" onClick={() => decideHoliday({ do: 'back', first: 'check' })}>
            <span><b>Go through the week first</b><small>{record.length ? 'With the record it is quick' : 'Without a record you ask everybody again'}</small></span>
            <b className="hours">{hours} h</b>
          </button>
        </div>
        <p>You decide once. What you find out comes after that.</p>
      </section>
    </div>
  );
}

/* Week 12 */

function End({ firm, holiday, result, onAgain }: PartProps & { result: HolidayResult; onAgain: (same: boolean) => void }) {
  const { shop, handover: { sam }, first } = holiday;
  const { week, lost, signs: paid, spent, firm: after, planned } = result;
  const { person } = shopInfo[shop];
  const story = holidayStory(holiday, result);
  const back = first === 'check' ? checkHours(holiday) : 0;
  const line = (name: string, amount: number) => amount !== 0 && <div><dt>{name}</dt><dd>{dollars(amount)}</dd></div>;
  return (
    <div className="morning-page">
      <section className="card">
        {week ? (
          <>
            <h2>What really happened</h2>
            <p>{truthText(holiday)}</p>
            <dl className="weeks-lines">
              <div><dt>Requests in five days</dt><dd>{week.all}</dd></div>
              <div><dt>Right, on the same day</dt><dd>{week.right}</dd></div>
              <div><dt>Right, one day late</dt><dd>{week.late}</dd></div>
              <div><dt>Done by the shop</dt><dd>{week.shop}</dd></div>
              <div><dt>Wrong, and nobody noticed</dt><dd>{week.wrong}</dd></div>
              <div><dt>Never answered</dt><dd>{week.open}</dd></div>
              <div><dt>Stolen</dt><dd>{week.stolen}</dd></div>
            </dl>
          </>
        ) : (
          <p>The door was closed. Nobody got a wrong answer, and nobody got an answer.</p>
        )}
        <h2>The money</h2>
        <dl className="weeks-lines">
          {line('Sam’s pay', sam && week ? -SAM_PAY : 0)}
          {line('Mistakes, and help of the shop', -lost)}
          {line('Stolen money', week ? -week.stolen * STOLEN_COST : 0)}
          {line('A friend signs', paid)}
          {line(`Odd jobs that you missed, ${spent + back} h`, -(spent + back) * ODD_PAY)}
          <div><dt>In the bank after week 12</dt><dd>{dollars(after.later)}</dd></div>
          <div><dt>If you had stayed at home</dt><dd>{dollars(planned.later)}</dd></div>
        </dl>
        <p>In week 8 nobody does odd jobs. That is part of the price of a holiday.</p>
      </section>
      <section className={`card story ${story.tone}`} role="status">
        <h2>{story.title}</h2>
        <div className="frank-says">
          <Face shop={shop} />
          <p>“{story.says}”</p>
        </div>
        <p>{story.text}</p>
        <p><b>Think about it:</b> {story.think}</p>
        <p><b>New word: automation bias.</b> When a machine is right many times, people stop reading. An approval is only worth something if somebody still has the time and the calm to say no.</p>
        <HintsUsed puzzles={['holiday']} />
        <Simplified text={holidaySimplified} />
        <div className="row">
          <button type="button" className="button yellow" onClick={() => onAgain(false)}>Another holiday</button>
          <button type="button" className="button pale" onClick={() => onAgain(true)}>The same week again</button>
          <LinkButton to="#/city">Your city</LinkButton>
        </div>
      </section>
      <section className="card whole-row">
        <h2>Chapter 1 is over</h2>
        <p>
          You found a client, built something, repaired it, and went away. {guests(firm).length > 1 ? `The other client noticed nothing.` : `${person} was your first client.`} What will your firm be next? Chapter 2 starts with a part that does not fit.
        </p>
        <div className="row"><LinkButton to="#/part">Start chapter 2</LinkButton></div>
      </section>
    </div>
  );
}
