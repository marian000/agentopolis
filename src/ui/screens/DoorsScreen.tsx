import { useEffect, useState } from 'react';
import { doorsIdeas, progressOf, stateOf, visitOf, wantedOf } from '../../game/doors';
import { decideDoors, nextDoors, setDoors, useGame } from '../../game/store';
import {
  clinicTexts, doorsSimplified, doorsStory, followedText, holdNames, jobNames, minutes, obstacleText, paid, pileState, pileText, placeNames, promiseNames, sentenceText, wantedText, weekTexts, who, worked,
} from '../../levels/doors';
import {
  clinicOf, endOf, holdOf, HOURS, JOBS, NEEDED, offerOf, pilesOf, PROMISES, seasonOf,
  type Ending, type Job, type Visit,
} from '../../sim/doors';
import { Way } from '../doors/Way';
import { Help, HintsUsed } from '../help/Help';
import { Simplified } from '../live/LiveHead';
import { NextStop } from '../road/NextStop';

const dollars = (amount: number) => (amount < 0 ? `−$${-amount}` : `$${amount}`);

export function DoorsScreen() {
  const work = useGame((game) => game.doors);
  const visit = visitOf(work);
  const ending = endOf(visit);
  const again = (same: boolean) => {
    nextDoors(same);
    window.scrollTo(0, 0);
  };
  return (
    <div className={`day morning weeks change doors ${ending ? '' : 'doors-now'}`}>
      {ending ? (
        <>
          <Head step={1} />
          <Afterwards visit={visit} ending={ending} onAgain={again} />
        </>
      ) : <Clinic key={work.run} visit={visit} />}
    </div>
  );
}

function Head({ step, hours }: { step: 0 | 1; hours?: number }) {
  return (
    <header className="day-head">
      <h1>Behind closed doors</h1>
      {hours !== undefined && <span className={hours > HOURS ? 'over' : undefined} data-tour="hours">To build: <b>{hours}</b> of {HOURS} hours</span>}
      <nav aria-label="Steps">
        {['Who learns this?', 'The week after'].map((name, i) => <span key={name} aria-current={i === step ? 'step' : undefined}>{name}</span>)}
      </nav>
    </header>
  );
}

function Clinic({ visit }: { visit: Visit }) {
  const season = seasonOf(visit.run);
  const clinic = clinicOf(season);
  const piles = pilesOf(clinic);
  const plan = useGame((game) => game.doors.plan);
  const [open, setOpen] = useState(visit.looks.at(-1)?.kind ?? piles[0]!.kind);
  const offer = offerOf(plan, clinic);
  const { obstacle, hours, saved, given, gained, money } = offer;
  // What is on the screen has been looked at, and it is replayed at every change of a door.
  useEffect(() => { decideDoors({ do: 'look', kind: open, plan }); }, [open, plan]);
  const amount: Readonly<Record<Job, number>> = {
    mail: clinic.animals.filter(({ mail }) => mail).length, letters: clinic.animals.filter(({ letter }) => letter).length, claims: clinic.animals.filter(({ claim }) => claim).length,
  };
  const toggle = (job: Job) => setDoors({ ...plan, jobs: JOBS.filter((one) => (one === job ? !plan.jobs.includes(one) : plan.jobs.includes(one))) });
  const end = (refuse: boolean) => {
    decideDoors(refuse ? { do: 'refuse' } : { do: 'sign', plan });
    window.scrollTo(0, 0);
  };
  return (
    <>
      <Head step={0} hours={hours} />
      <Help tour="doors" puzzle="doors" picked={doorsIdeas(plan)} signals={{ opened: open }} />
      <main className="doors-desk">
        <section aria-label="The clinic">
          <div className="card doors-clinic">
            <h2>Willow Vet</h2>
            <ul>{clinicTexts(season).map((text) => <li key={text}>{text}</li>)}</ul>
          </div>
          <div className="card doors-inbox" data-tour="inbox">
            <h2>Last week’s messages</h2>
            {piles.map(({ kind, count, claims }) => {
              const state = stateOf(visit, plan, kind);
              return (
                <button key={kind} type="button" aria-pressed={kind === open} onClick={() => setOpen(kind)}>
                  <span>{who[kind].title}</span> <small>{pileText(count, claims)}</small> <em className={state}>{pileState[state]}</em>
                </button>
              );
            })}
          </div>
        </section>
        <div>
          <section className="doors-jobs" aria-label="Work you take, each week" data-tour="jobs">
            <h2>Work you take, each week</h2>
            {JOBS.map((job) => (
              <button key={job} type="button" aria-pressed={plan.jobs.includes(job)} onClick={() => toggle(job)}>
                <i aria-hidden="true">{plan.jobs.includes(job) ? '✓' : '+'}</i> <span>{jobNames[job]}</span> <small>{amount[job]}</small>
              </button>
            ))}
          </section>
          <Way key={open} season={season} pile={piles.find(({ kind }) => kind === open)!} plan={plan} onPlan={setDoors} />
          <section className="card doors-offer" aria-label="The offer" data-tour="offer">
            <div>
              <p><b>You promise</b> <small>Kinds followed with these doors</small></p>
              <ul>
                {PROMISES.map((promise) => {
                  const progress = progressOf(visit, plan, promise);
                  return <li key={promise}><span>{promiseNames[promise]}</span> <small className={progress.left ? undefined : 'done'}>{followedText(progress)}</small></li>;
                })}
              </ul>
            </div>
            <dl className="weeks-lines">
              <div><dt>Work the program saves</dt><dd>{minutes(saved)}</dd></div>
              <div><dt>She gives, of {season.free} min</dt><dd>{minutes(given)}</dd></div>
              <div><dt>She wins, at least {NEEDED} min</dt><dd>{minutes(gained)}</dd></div>
              <div><dt>Yours, if you keep your word</dt><dd>{dollars(money)}</dd></div>
            </dl>
            <div className="doors-sign">
              {obstacle && <p id="doors-why">{obstacleText(obstacle, offer, season)}</p>}
              <div className="row">
                <button type="button" className="button pale" onClick={() => end(true)}>Say no</button>
                <button type="button" className="button yellow" disabled={obstacle !== undefined} aria-describedby={obstacle && 'doors-why'} onClick={() => end(false)}>Sign</button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

function Afterwards({ visit, ending, onAgain }: { visit: Visit; ending: Ending; onAgain: (same: boolean) => void }) {
  const { offer, kept, earned } = ending;
  const { tone, title, says, hindsight } = doorsStory(ending);
  const { kind, sentence, places } = wantedOf(visit.run, visit.signed!);
  const events = weekTexts(ending);
  return (
    <main className="change-end">
      <section className={`card story ${tone}`} role="status">
        <h2>{title}</h2>
        <p><b>Hannah</b> <span>“{says}”</span></p>
        <HintsUsed puzzles={['doors']} />
      </section>
      <NextStop after="doors" />
      <section className="card">
        <h2>Your three promises</h2>
        <ul className="doors-kept">
          {PROMISES.map((promise) => (
            <li key={promise} className={!offer ? undefined : kept[promise] ? 'good' : 'bad'}><span>{promiseNames[promise]}</span> <b>{!offer ? 'Not promised' : kept[promise] ? 'Kept' : 'Broken'}</b></li>
          ))}
        </ul>
        {events.length > 0 && <h2>What happened</h2>}
        {events.map((one) => <div key={one.title} className={`change-happened ${one.tone}`}><b>{one.title}</b>{one.text && <p>{one.text}</p>}</div>)}
      </section>
      <section className="card">
        <h2>Where did this sentence go?</h2>
        <blockquote>{sentenceText(kind, sentence)}</blockquote>
        <p>{wantedText(kind)}</p>
        <ul className="doors-places">{places.map((place) => <li key={place}><b>{placeNames[place]}</b> <span>{holdNames[holdOf[place]]}</span></li>)}</ul>
      </section>
      <section className="card">
        <h2>Hours and money</h2>
        <dl className="weeks-lines">
          {offer && (
            <>
              <div><dt>Hannah won</dt><dd>{minutes(offer.gained)}</dd></div>
              <div><dt>The clinic pays for that</dt><dd>{dollars(paid(offer))}</dd></div>
              <div><dt>Your {offer.hours} hours, worth elsewhere</dt><dd>{dollars(-worked(offer))}</dd></div>
              {offer.breaches.length > 0 && <div><dt>The contract is gone</dt><dd>{dollars(-offer.money)}</dd></div>}
            </>
          )}
          <div><dt><b>Together</b></dt><dd>{dollars(earned)}</dd></div>
        </dl>
        <p>{hindsight}</p>
        <Simplified text={doorsSimplified} />
      </section>
      <section className="card change-think">
        <p><b>Think about it:</b> <span>What did you stop, and what could the clinic no longer do because of it?</span></p>
        <div className="row">
          <button type="button" className="button pale" onClick={() => onAgain(true)}>The same clinic again</button>
          <button type="button" className="button pale" onClick={() => onAgain(false)}>Another clinic</button>
        </div>
      </section>
    </main>
  );
}
