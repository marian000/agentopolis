import { useEffect, useMemo, useRef, useState } from 'react';
import { lostBy, nowOf, oddJobs, PAPERS, phonesIdeas, phonesOf, type PaperId } from '../../game/phones';
import { decidePhones, nextPhones, openPaper, useGame } from '../../game/store';
import { beforeText, calls, clientName, clock, dayRows, duration, fridayLeft, jobInfo, jobsFor, mondayText, paperInfo, phonesSimplified, phonesStory, refusal, savedText, shortName, stateOf } from '../../levels/phones';
import { waitersAt } from '../../map/phones';
import type { PlaceId } from '../../map/quarter/plan';
import type { Work } from '../../map/quarter/quarter-view';
import {
  clientOf, CLOSING, clockOf, endOf, FRIDAY, friday, HALF_HOUR, halfHours, LASTING, MONDAY, ODD_JOB, spent,
  type Client, type JobId, type Phones, type PhonesEnd,
} from '../../sim/phones';
import { prefersReducedMotion } from '../browser';
import { Help, HintsUsed } from '../help/Help';
import { Choice, Simplified } from '../live/LiveHead';
import { Paper } from '../phones/Paper';
import { Camera } from '../quarter/Camera';
import { useQuarter } from '../quarter/useQuarter';
import { NextStop } from '../road/NextStop';

const CLIENTS = ['hotel', 'frank', 'nora'] as const satisfies readonly (Client & PlaceId & PaperId)[];
const STEPS = ['Friday', 'Monday', 'Next Friday'] as const;
const dollars = (amount: number) => `${amount < 0 ? '−' : ''}$${Math.abs(amount).toLocaleString('en-US')}`;
/** How fast the afternoon passes on the screen: at most this long for one job. */
const PACE = { halfHour: 1100, most: 2800 } as const;

export default function PhonesScreen() {
  const work = useGame((game) => game.phones);
  const phones = useMemo(() => phonesOf(work), [work.run, work.steps]);
  const result = endOf(phones);
  const shown = useClock(nowOf(phones), work.run);
  const lost = lostBy(phones, shown);
  const step = result ? 2 : shown >= CLOSING ? 1 : 0;
  const again = (same: boolean) => {
    nextPhones(same);
    window.scrollTo(0, 0);
  };
  return (
    <div className={`day phones${step === 0 ? ' quarter' : ''}`}>
      <header className="day-head">
        <h1>Both phones ring</h1>
        <span>Time <b>{step === 0 ? clock(shown) : step === 1 ? '10:00' : '17:00'}</b></span>
        <span data-tour="lost">Lost so far <b>{dollars(result ? result.lost : step === 1 ? friday(phones.facts, phones.slots).lost : lost.hotel + lost.frank + lost.nora)}</b></span>
        <nav aria-label="Days">
          {STEPS.map((name, i) => <span key={name} aria-current={i === step ? 'step' : undefined}>{name}</span>)}
        </nav>
      </header>
      {result ? <End phones={phones} result={result} before={work.before ?? 0} onAgain={again} />
        : step === 1 ? <Monday key={work.run} phones={phones} />
        : <Afternoon key={work.run} phones={phones} shown={shown} opened={work.opened} lost={lost} />}
    </div>
  );
}

/** The second that the screen shows. It runs after the decisions, and never ahead of them. */
function useClock(now: number, run: number): number {
  const [shown, setShown] = useState(now);
  const at = useRef({ shown: now, run });
  useEffect(() => {
    const from = at.current.shown;
    const show = (second: number) => {
      at.current.shown = second;
      setShown(second);
    };
    if (now <= from || run !== at.current.run || prefersReducedMotion()) {
      at.current.run = run;
      show(now);
      return;
    }
    const takes = Math.min(PACE.most, ((now - from) / HALF_HOUR) * PACE.halfHour);
    let start: number | undefined;
    let frame = 0;
    const tick = (time: number) => {
      start ??= time;
      const part = Math.min(1, (time - start) / takes);
      // Whole minutes are enough for the clock and for the line of guests.
      show(part === 1 ? now : from + Math.floor(((now - from) * part) / 60) * 60);
      if (part < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [now, run]);
  // A new Friday is there at once, not one picture later.
  return run === at.current.run ? Math.min(shown, now) : now;
}

/* 1. Friday */

function Afternoon({ phones, shown, opened, lost }: { phones: Phones; shown: number; opened: readonly PaperId[]; lost: Readonly<Record<Client, number>> }) {
  const [paper, setPaper] = useState<PaperId | null>(null);
  const { facts, slots } = phones;
  const today = friday(facts, slots);
  const slot = Math.floor(shown / HALF_HOUR);
  const isMoving = shown < nowOf(phones);
  const isSeen = opened.includes('hotel') || opened.includes('guest');
  const waiters = useMemo(() => waitersAt(today.guests, shown, isSeen), [today.guests, shown, isSeen]);
  const isTruckGone = slot >= facts.truck;
  const work = useMemo((): Work => ({ hour: 13 + shown / 3600, waiters, isTruckGone }), [shown, waiters, isTruckGone]);
  const open = (id: PaperId) => {
    openPaper(id);
    setPaper(id);
  };
  const { host, labels, view, failed, press } = useQuarter({
    first: CLIENTS, work,
    onPick: (id) => { const client = CLIENTS.find((one) => one === id); if (client) open(client); },
    onHome: () => view.current?.home(),
  });
  const start = (job: JobId | 'watch') => decidePhones({ do: 'work', slot: job });
  const state = (client: Client) => stateOf(client, phones, today, slot, waiters.length, opened.includes('nora'));
  const client = CLIENTS.find((one) => one === paper);
  return (
    <main className="phones-friday">
      <Help tour="phones" puzzle="phones" picked={phonesIdeas(phones)} signals={{ paper }} />
      <div className="phones-map" data-tour="map">
        <div className="quarter-map" role="group" tabIndex={0} aria-label="Map of the quarter. The arrow keys move it, plus and minus zoom, Q and E turn it." onKeyDown={press}>
          <div ref={host} className="canvas" />
          {CLIENTS.map((id) => (
            <button key={id} ref={(element) => { labels.current[id] = element; }} type="button" className={`map-label ${id}${paper === id ? ' selected' : ''}`} onClick={() => open(id)}>
              {clientName[id]}
              <small>{state(id)}</small>
            </button>
          ))}
          {failed && <p className="map-error">This browser cannot draw the map. You can still play: everything is in the papers.</p>}
        </div>
        <Camera view={view} onHome={() => view.current?.home()} />
        <p className="phones-key">
          {isSeen ? <><i className="model" /> waits for the model <i className="desk" /> waits for the front desk</> : 'Everybody in the line is a guest who waits for an answer.'}
        </p>
      </div>
      <section className="phones-panel" aria-label="Papers">
        <div className="phones-tabs" data-tour="papers" role="group" aria-label="Papers">
          {PAPERS.map((id) => (
            <button key={id} type="button" aria-pressed={paper === id} onClick={() => open(id)}>
              {paperInfo[id].tab}
              {!opened.includes(id) && <i role="img" aria-label="Not opened yet" />}
            </button>
          ))}
        </div>
        <div className="phones-paper" data-tour="jobs">
          {paper ? <Paper key={paper} paper={paper} phones={phones} today={today} now={shown} /> : (
            <>
              <h2>Three people want you at once</h2>
              {CLIENTS.map((id) => <p key={id} className={`phones-call ${id}`}><b>{clientName[id]}</b> <span>“{calls[id]}”</span></p>)}
              <p>Open a paper to see what is behind each call. Reading stops the clock. The jobs are in the papers too.</p>
            </>
          )}
          {client && (
            <section className="phones-jobs" aria-label="What you can do">
              <h2>What you can do <span>Lost so far <b>{dollars(lost[client])}</b></span></h2>
              {jobsFor(facts).filter((job) => clientOf[job] === client || (job === 'repair' && client === 'nora')).map((job) => {
                const no = refusal(phones, job, state(clientOf[job]), isMoving);
                return <Choice key={job} name={jobInfo[job].name} note={jobInfo[job].note} side={no ?? duration(halfHours[job])} on={false} disabled={isMoving || no !== null} onClick={() => start(job)} />;
              })}
            </section>
          )}
        </div>
      </section>
      <section className="phones-line" data-tour="line" aria-label="Your afternoon">
        <ol>
          {slots.map((job, i) => <li key={i} className={job === 'watch' ? 'watch' : clientOf[job]} style={{ gridColumn: `span ${spent([job])}` }}>{shortName(job)}</li>)}
          {Array.from({ length: FRIDAY - clockOf(phones) }, (_, i) => {
            const at = clockOf(phones) + i;
            return <li key={`free-${at}`} className="free">{clock(at * HALF_HOUR)}{opened.includes('nora') && at === facts.truck && <small>Truck</small>}</li>;
          })}
        </ol>
        <p>{fridayLeft(clockOf(phones))}</p>
        <button type="button" className="button pale" disabled={isMoving} onClick={() => start('watch')}>Only watch, 30 min</button>
      </section>
    </main>
  );
}

/* 2. Monday */

const DayRows = ({ title, rows }: { title: string; rows: ReturnType<typeof dayRows> }) => (
  <section className="card">
    <h2>{title}</h2>
    {rows.map(({ client, text, more, lost }) => (
      <div key={client} className={`phones-row ${client}`}>
        <b>{clientName[client]}</b><b>{dollars(-lost)}</b>
        <p>{text}</p>
        {more && <small>{more}</small>}
      </div>
    ))}
  </section>
);

function Monday({ phones }: { phones: Phones }) {
  const [jobs, setJobs] = useState<readonly JobId[]>([]);
  const { facts, slots } = phones;
  const today = friday(facts, slots);
  return (
    <main className="phones-after">
      <Help puzzle="phones" picked={phonesIdeas({ slots, monday: jobs })} signals={{}} />
      <DayRows title={`Friday cost ${dollars(today.lost)}`} rows={dayRows(today, false, slots)} />
      <section className="card">
        <h2>What stays for next Friday?</h2>
        <p>You are away next Friday, and only what you repaired will work. A half hour that you do not need brings ${ODD_JOB}.</p>
        <div className="phones-stay">
          {jobsFor(facts, LASTING).map((job) => {
            const isBuilt = slots.includes(job);
            const isOn = jobs.includes(job);
            const isTooLong = !isOn && spent([...jobs, job]) > MONDAY;
            return (
              <Choice
                key={job} name={jobInfo[job].name} note={jobInfo[job].note} on={isOn} disabled={isBuilt || isTooLong}
                side={isBuilt ? 'Built on Friday' : isTooLong ? `Needs ${duration(halfHours[job])}` : duration(halfHours[job])}
                onClick={() => setJobs(isOn ? jobs.filter((one) => one !== job) : [...jobs, job])}
              />
            );
          })}
        </div>
        <p role="status">{mondayText(jobs)}</p>
        <button type="button" className="button yellow" onClick={() => { decidePhones({ do: 'monday', jobs }); window.scrollTo(0, 0); }}>Let the next Friday begin</button>
      </section>
    </main>
  );
}

/* 3. The Friday without you */

function End({ phones, result, before, onAgain }: { phones: Phones; result: PhonesEnd; before: number; onAgain: (same: boolean) => void }) {
  const { facts, slots, monday = [] } = phones;
  const story = phonesStory(result);
  return (
    <main className="phones-after phones-end">
      <section className={`card story ${story.tone}`} role="status">
        <h2>{story.title}</h2>
        <p><b>{clientName[story.who]}</b> <span>“{story.says}”</span></p>
        <p>{savedText(facts, result)}</p>
        <p><b>Think about it:</b> Whom did you let wait, and what had you seen before you decided it?</p>
        <p>{beforeText(before)}</p>
        <NextStop after="phones" />
        <HintsUsed puzzles={['phones']} />
        <div className="row">
          <button type="button" className="button pale" onClick={() => onAgain(false)}>Another Friday</button>
          <button type="button" className="button pale" onClick={() => onAgain(true)}>The same Friday again</button>
        </div>
      </section>
      <DayRows title="With you" rows={dayRows(result.friday, false, slots)} />
      <DayRows title="Without you" rows={dayRows(result.next, true, slots)} />
      <section className="card phones-cost">
        <h2>What it cost</h2>
        <dl className="weeks-lines">
          <div><dt>This Friday</dt><dd>{dollars(-result.friday.lost)}</dd></div>
          <div><dt>The next Friday</dt><dd>{dollars(-result.next.lost)}</dd></div>
          <div><dt>Odd jobs you gave up on Monday, of {dollars(oddJobs(MONDAY))}</dt><dd>{dollars(-spent(monday) * ODD_JOB)}</dd></div>
          <div><dt><b>Together</b></dt><dd>{dollars(-result.lost)}</dd></div>
        </dl>
        <Simplified text={phonesSimplified} />
      </section>
    </main>
  );
}
