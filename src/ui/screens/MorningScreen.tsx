import { useState, type ReactNode } from 'react';
import { bankOf, canSign, finished, hoursLeftOf, morningIdeas, notesOf, proofOf, type Finished } from '../../game/morning';
import { anotherMorning, chooseBuild, goLive, noteSurprise, shakeHands, sortQuestion, tellFrank, tryAgain, useGame, watchedPerson, type MorningWork } from '../../game/store';
import {
  CLAIMS, claimTexts, firstQuote, frankSays, gusSays, hourCells, itemNames, morningSimplified, NOTES, noteText, people, pileNames, pileStory, pledgeNames, pledgeNote, proofStory, readerInfo, readerQuestion,
  readText, safetyInfo, sayText, sheetInfo, sheetStory, stateNames, strongNotes, testTexts, tripInfo, unsureInfo, unsureQuestion, type Note,
} from '../../levels/morning';
import {
  afterWeeks, awayOf, backAt, BAD_MORNING, buildHours, cars, complete, END, isSurprise, jobs, LIFT_BUSY, lostVisitors, mornings, partsOf, PEOPLE, PILES, PLEDGES, problemOf, slotFor, tripsLeft, tryOut, WEEKS,
  type Person, type Problem, type Reader, type Safety, type Unsure,
} from '../../sim/morning';
import frank from '../art/frank.svg';
import { Help, HintsUsed } from '../help/Help';
import { Choice, Simplified } from '../live/LiveHead';
import { clockText, Controls, Minutes, Strip, StripHours, useMorningClock } from '../morning/clock';
import { Garage } from '../morning/Garage';
import { NextStop } from '../road/NextStop';

const STEPS = ['Watch', 'Questions', 'Problem', 'Build', 'Proof'] as const;
type Step = 0 | 1 | 2 | 3 | 4;

export function MorningScreen() {
  const work = useGame((game) => game.morning);
  const [step, setStep] = useState<Step>(work.live ? 4 : work.signed ? 3 : 0);
  const end = finished(work);
  const isOpen = (one: number) => (one === 4 ? end !== null : one === 3 ? work.signed : true);

  function go(next: Step) {
    setStep(next);
    window.scrollTo(0, 0);
  }

  return (
    <div className="day morning">
      <header className="day-head">
        <h1>A morning at Frank’s</h1>
        <span>
          Bank <b>${bankOf(work)}</b>
        </span>
        <span>
          Hours left <b>{hoursLeftOf(work)}</b>
        </span>
        <nav aria-label="Steps">
          {STEPS.map((name, one) => (
            <button key={name} type="button" aria-current={one === step ? 'step' : undefined} disabled={!isOpen(one)} onClick={() => go(one as Step)}>
              {name}
            </button>
          ))}
          <a href="#/city">Your city</a>
        </nav>
      </header>
      {step === 0 && <Watch work={work} onNext={() => go(1)} />}
      {step === 1 && <Questions work={work} onNext={() => go(2)} />}
      {step === 2 && <Tell work={work} onBack={() => go(1)} onNext={() => go(3)} />}
      {step === 3 && <Workshop work={work} onNext={() => { goLive(); go(4); }} />}
      {step === 4 && end && <NextMorning key={work.bad} work={work} end={end} go={go} />}
    </div>
  );
}

const MorningHelp = ({ work }: { work: MorningWork }) => <Help puzzle="morning" picked={morningIdeas(work)} active={!work.live} inPage signals={{}} />;

const Frank = ({ children }: { children: ReactNode }) => (
  <div className="frank-says">
    <img src={frank} alt="Frank" />
    <p aria-live="polite">“{children}”</p>
  </div>
);

/** All notes are counted, and those from this step are shown. */
function Notes({ work, from }: { work: MorningWork; from: readonly Note[] }) {
  const notes = notesOf(work);
  const shown = notes.filter((note) => from.includes(note));
  const problem = problemOf(work.run);
  return (
    <>
      <h2>
        Your notes: {notes.length} of {NOTES.length}
      </h2>
      {shown.length === 0 && from === PEOPLE && <p>Follow one person until 10:00 and you get a note.</p>}
      <ul className="morning-notes" aria-live="polite">
        {shown.map((note) => <li key={note}>{noteText(problem, note, work.surprise)}</li>)}
      </ul>
    </>
  );
}

/* 1. Watch */

function Watch({ work, onNext }: { work: MorningWork; onNext: () => void }) {
  const problem = problemOf(work.run);
  const { trips } = mornings[problem];
  const [who, setWho] = useState<Person>('dana');
  const [seen, setSeen] = useState<Readonly<Record<Person, number>>>({ dana: 0, gus: 0, customers: 0 });
  const seenOf = (person: Person) => (work.watched.includes(person) ? END : seen[person]);
  const clock = useMorningClock(0, (time) => {
    setSeen((before) => (time > before[who] ? { ...before, [who]: time } : before));
    if (time >= END) watchedPerson(who);
  });
  const parts = partsOf(who, problem, trips);

  function follow(person: Person) {
    if (person === who) return;
    clock.move(0);
    setWho(person);
  }

  return (
    <>
      <section className="day-map" aria-label="The garage">
        <Garage problem={problem} trips={trips} time={clock.time} onFollow={follow} />
        <div className="corner quote-card">
          <img src={frank} alt="Frank" />
          <p>“{firstQuote}”</p>
        </div>
        <div className="corner morning-side" data-tour="notes">
          <Notes work={work} from={PEOPLE} />
        </div>
        <Help tour="morning" puzzle="morning" picked={morningIdeas(work)} active={!work.live} signals={{ playing: clock.isPlaying }} />
      </section>
      <section className="tray morning-tray" aria-label="Follow someone">
        <div className="row">
          <h2>Follow</h2>
          <div className="chips" data-tour="people" role="group" aria-label="Follow">
            {PEOPLE.map((person) => (
              <button key={person} type="button" aria-pressed={person === who} onClick={() => follow(person)}>
                {people[person].name}
                <small>{seenOf(person) >= END ? 'Watched' : `Seen until ${clockText(seenOf(person))}`}</small>
              </button>
            ))}
          </div>
          <button type="button" className="button yellow" data-tour="open" onClick={onNext}>
            Open the questions
          </button>
        </div>
        <Controls clock={clock} trips={trips} />
        <div data-tour="minutes">
          <Strip parts={parts} until={seenOf(who)} now={clock.time} />
          <StripHours />
          <Minutes parts={parts} names={people[who].doing} until={clock.time} />
        </div>
      </section>
    </>
  );
}

/* 2. The five questions, and the two sheets */

function Questions({ work, onNext }: { work: MorningWork; onNext: () => void }) {
  const problem = problemOf(work.run);
  const { trips } = mornings[problem];
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="morning-page">
      <section className="card">
        <div className="row spread">
          <h2>What did Dana ask Gus?</h2>
          <MorningHelp work={work} />
        </div>
        <p aria-live="polite">{pileStory(problem, work.piles)}</p>
        <ul className="questions-asked">
          {trips.map((trip, i) => {
            const { who, text } = tripInfo[trip.id]!;
            const pile = work.piles[trip.id];
            const isOpen = open === trip.id;
            return (
              <li key={trip.id}>
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : trip.id)}>
                  <b>{clockText(trip.at)}</b>
                  <span>{who}</span>
                  <small>{backAt(trip) - trip.at} min away</small>
                  <strong className={pile ?? ''}>{pile ? pileNames[pile] : 'Not sorted'}</strong>
                </button>
                {isOpen && (
                  <div>
                    <p className="said">“{text}”</p>
                    <p>{gusSays(problem, i)}</p>
                    <div className="chips" role="group" aria-label="Which pile">
                      {PILES.map((one) => (
                        <button key={one} type="button" aria-pressed={pile === one} onClick={() => sortQuestion(trip.id, one)}>
                          {pileNames[one]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section className="card">
        <Sheets key={problem} problem={problem} />
        <div className="foot">
          <Notes work={work} from={strongNotes} />
          <button type="button" className="button yellow" onClick={onNext}>
            Tell Frank what you saw
          </button>
        </div>
      </section>
    </div>
  );
}

function Sheets({ problem }: { problem: Problem }) {
  const { title, calendar, wall, lay, take, pick, items } = sheetInfo[problem];
  const [isOver, setOver] = useState(false);
  const [item, setItem] = useState<string | null>(null);

  function look(next: string | null, over: boolean) {
    setItem(next);
    setOver(over);
    if (over && next !== null && isSurprise(problem, next)) noteSurprise(next);
  }

  return (
    <>
      <div className="row spread">
        <h2>{title}</h2>
        <button type="button" className={isOver ? 'button pale' : 'button yellow'} aria-pressed={isOver} onClick={() => look(item, !isOver)}>
          {isOver ? take : lay}
        </button>
      </div>
      <div className="wide-table">
        {problem === 'fit' ? <ThursdayTable calendar={calendar} wall={wall} item={item} isOver={isOver} /> : <CarTable calendar={calendar} wall={wall} item={item} isOver={isOver} />}
      </div>
      <div className="chips" role="group" aria-label={pick}>
        {items.map((one) => (
          <button key={one} type="button" aria-pressed={one === item} onClick={() => look(one, isOver)}>
            {itemNames[one]}
            {problem === 'fit' && <small>{isOver ? jobs[one]!.lift ? `${jobs[one]!.hours} h, lift` : `${jobs[one]!.hours} h` : '? h'}</small>}
          </button>
        ))}
      </div>
      <p className="sheet-says" aria-live="polite">{sheetStory(problem, item, isOver)}</p>
    </>
  );
}

interface TableProps {
  calendar: string;
  wall: string;
  item: string | null;
  isOver: boolean;
}

function ThursdayTable({ calendar, wall, item, isOver }: TableProps) {
  const start = isOver && item ? slotFor(item) : null;
  const isBooked = (hour: number) => start !== null && item !== null && hour >= start && hour < start + jobs[item]!.hours;
  return (
    <table className="sheets">
      <thead>
        <tr>
          <th scope="col">Hour</th>
          {hourCells.map(({ hour }) => <th key={hour} scope="col">{hour}:00</th>)}
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">{calendar}</th>
          {hourCells.map(({ hour, isFree }) => <td key={hour} className={isBooked(hour) ? 'booked' : isFree ? 'free' : 'busy'}>{isFree ? 'Free' : 'Busy'}</td>)}
        </tr>
        <tr>
          <th scope="row">{wall}</th>
          {hourCells.map(({ hour }) => {
            const isBusy = LIFT_BUSY.includes(hour);
            return <td key={hour} className={!isOver ? 'hidden-cell' : isBooked(hour) ? 'booked' : isBusy ? 'taken' : 'free'}>{!isOver ? '?' : isBusy ? 'In use' : 'Free'}</td>;
          })}
        </tr>
      </tbody>
    </table>
  );
}

function CarTable({ calendar, wall, item, isOver }: TableProps) {
  return (
    <table className="sheets">
      <thead>
        <tr>
          <th scope="col">Car</th>
          {Object.keys(cars).map((car) => <th key={car} scope="col" className={car === item ? 'chosen' : ''}>{itemNames[car]}</th>)}
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">{calendar}</th>
          {Object.entries(cars).map(([car, { promised }]) => <td key={car} className="free">{promised}</td>)}
        </tr>
        <tr>
          <th scope="row">{wall}</th>
          {Object.entries(cars).map(([car, { state }]) => <td key={car} className={!isOver ? 'hidden-cell' : state === 'done' ? 'free' : 'taken'}>{isOver ? stateNames[state] : '?'}</td>)}
        </tr>
      </tbody>
    </table>
  );
}

/* 3. Tell Frank */

function Tell({ work, onBack, onNext }: { work: MorningWork; onBack: () => void; onNext: () => void }) {
  const problem = problemOf(work.run);
  const notes = notesOf(work);
  const proof = proofOf(work);
  const { claim, pledge, signed } = work;
  return (
    <div className="morning-page">
      <section className="card whole-row">
        <div className="row spread">
          <Frank>{frankSays(problem, { ...work, proof })}</Frank>
          <MorningHelp work={work} />
        </div>
      </section>
      <section className="card">
        <h2>1. What is the problem?</h2>
        <div className="stack">
          {CLAIMS.map((one) => <Choice key={one} name={claimTexts[one]} on={claim === one} disabled={signed} onClick={() => tellFrank({ claim: one })} />)}
        </div>
      </section>
      <section className="card">
        <h2>2. How do you know?</h2>
        <p>{notes.length ? 'Use up to two notes. You can only use what you saw.' : 'You have no notes yet. Go back and watch.'}</p>
        <div className="stack">
          {notes.map((note) => (
            <Choice
              key={note}
              name={noteText(problem, note, work.surprise)}
              on={proof.includes(note)}
              disabled={signed}
              onClick={() => tellFrank({ proof: proof.includes(note) ? proof.filter((one) => one !== note) : [...proof, note].slice(-2) })}
            />
          ))}
        </div>
      </section>
      <section className="card">
        <h2>3. What do you promise?</h2>
        <div className="stack">
          {PLEDGES.map((one) => <Choice key={one} name={pledgeNames[one]} note={pledgeNote(one)} on={pledge === one} disabled={signed} onClick={() => tellFrank({ pledge: one })} />)}
        </div>
        <div className="foot">
          {signed ? (
            <button type="button" className="button yellow" onClick={onNext}>
              Go to your workshop
            </button>
          ) : (
            <>
              <p>Frank pays half now, and half when it works.</p>
              <button type="button" className="button yellow" disabled={!canSign(work)} onClick={shakeHands}>
                Shake hands
              </button>
              <button type="button" className="button pale" onClick={onBack}>
                Back to the questions
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

/* 4. Build and try */

function Workshop({ work, onNext }: { work: MorningWork; onNext: () => void }) {
  const problem = problemOf(work.run);
  const { build, live } = work;
  const full = complete(build);
  const [ran, setRan] = useState<string | null>(null);
  const now = JSON.stringify(full);
  const results = full && ran === now ? tryOut(problem, full) : null;
  const isList = build.reader === 'list';
  return (
    <div className="morning-page">
      <section className="card whole-row flow">
        <div className="yellow-part"><b>Message</b><span>In the customer’s own words</span></div>
        <div className="violet-part"><b>{isList ? 'Dana' : 'Reader'}</b><span>{problem === 'fit' ? 'Which repair is it?' : 'Which car is it?'}</span></div>
        <div className="sky-part"><b>Lookup</b><span>Both sheets together. No AI</span></div>
        <div className="green-part"><b>Answer</b><span>Dana reads it and says it</span></div>
        <MorningHelp work={work} />
      </section>
      <section className="card">
        <h2>You decide, agents build</h2>
        <p>Joining the two sheets takes {buildHours.lookup} h. Three things are still open.</p>
        <fieldset disabled={live}>
          <legend>1. {readerQuestion[problem]}</legend>
          <div className="plan-cards few">
            {(['list', 'model'] as Reader[]).map((one) => <Choice key={one} {...readerInfo[one]} side={`${buildHours.reader[one]} h`} on={build.reader === one} onClick={() => chooseBuild({ reader: one })} />)}
          </div>
        </fieldset>
        <fieldset disabled={live || isList}>
          <legend>2. {unsureQuestion[problem]}</legend>
          {isList ? (
            <p>With a list, Dana asks Gus about everything that has no name on it.</p>
          ) : (
            <div className="plan-cards three">
              {(['guess', 'ask', 'gus'] as Unsure[]).map((one) => <Choice key={one} {...unsureInfo[one]} side={`${buildHours.unsure[one]} h`} on={build.unsure === one} onClick={() => chooseBuild({ unsure: one })} />)}
            </div>
          )}
        </fieldset>
        <fieldset disabled={live}>
          <legend>3. “Is it safe to drive?”</legend>
          <div className="plan-cards few">
            {(['gus', 'model'] as Safety[]).map((one) => <Choice key={one} {...safetyInfo[one]} side={`${buildHours.safety[one]} h`} on={build.safety === one} onClick={() => chooseBuild({ safety: one })} />)}
          </div>
        </fieldset>
        {build.reader === 'model' && (
          <p className="new-word">
            <b>New word: structured output.</b> The model does not chat here. It must answer with one name from Gus’s list, so ordinary code can use it. It never sees the calendar, so it cannot invent an hour.
          </p>
        )}
      </section>
      <section className="card">
        <div className="row spread">
          <h2>Try it on new messages</h2>
          <button type="button" className="button yellow" disabled={!full} onClick={() => setRan(now)}>
            Run the five
          </button>
        </div>
        <p aria-live="polite">{!full ? 'Make the three choices first.' : results ? 'Compare the answers with what was true. Would you put this on Dana’s desk?' : 'Five messages that you have not seen before. Trying is free.'}</p>
        <div className="wide-table">
          <table className="evidence">
            <thead>
              <tr>
                <th scope="col">Message</th>
                <th scope="col">Read as</th>
                <th scope="col">Answer</th>
                <th scope="col">What it really was</th>
              </tr>
            </thead>
            <tbody>
              {mornings[problem].tests.map(({ id, about }, i) => (
                <tr key={id}>
                  <th scope="row">{testTexts[id]}</th>
                  <td>{results && readText(results[i]!, about === null)}</td>
                  <td>{results && sayText(results[i]!)}</td>
                  <td>{results && (about === null ? 'Only a mechanic can say' : itemNames[about])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="foot">
          <button type="button" className="button yellow" disabled={!full || live} onClick={onNext}>
            Put it on Dana’s desk
          </button>
          {!live && full && !results && <p>You have not tried this version yet.</p>}
        </div>
      </section>
    </div>
  );
}

/* 5. The same morning again */

function NextMorning({ work, end: { problem, build, pledge, proof }, go }: { work: MorningWork; end: Finished; go: (step: Step) => void }) {
  const { trips } = mornings[problem];
  const [day, setDay] = useState<'before' | 'after'>('after');
  const clock = useMorningClock(0);
  const left = tripsLeft(problem, build);
  const shown = day === 'after' ? left : trips;
  const [before, after] = [partsOf('dana', problem, trips), partsOf('dana', problem, left)];
  const story = proofStory(problem, build, pledge);
  const { money, hours, hourly } = afterWeeks(build, proof);
  return (
    <>
      <section className="day-map" aria-label="The garage">
        <Garage problem={problem} trips={shown} time={clock.time} hasSystem={day === 'after'} />
        <div className="corner morning-pay">
          <h2>What Frank pays</h2>
          <dl>
            <dt>First half</dt>
            <dd>${proof.first}</dd>
            <dt>Second half</dt>
            <dd>${proof.kept ? proof.first : 0}</dd>
            {proof.kept && work.bad > 0 && (
              <>
                <dt>Mornings that went wrong: {work.bad}</dt>
                <dd>−${proof.first - proof.second}</dd>
              </>
            )}
            <dt>Every week</dt>
            <dd>{proof.kept ? `$${proof.weekly}` : 'Not yet'}</dd>
          </dl>
        </div>
        <div className={`corner morning-side story ${story.tone}`} role="status">
          <h2>{story.title}</h2>
          <p>{story.text}</p>
          <p>
            <b>Think about it:</b> {story.think}
          </p>
        </div>
      </section>
      <section className="tray" aria-label="Before and after">
        <div className="tray-main">
          <div className="row">
            <div className="chips" role="group" aria-label="Which morning">
              {([['before', 'Before'], ['after', 'After']] as const).map(([id, name]) => (
                <button key={id} type="button" aria-pressed={day === id} onClick={() => { clock.move(0); setDay(id); }}>
                  {name}
                </button>
              ))}
            </div>
            <Controls clock={clock} trips={shown} />
          </div>
          <div className="two-strips">
            <b>Before</b>
            <Strip parts={before} until={END} now={day === 'before' ? clock.time : undefined} />
            <b>After</b>
            <Strip parts={after} until={END} now={day === 'after' ? clock.time : undefined} />
          </div>
          <Minutes parts={after} names={people.dana.doing} until={END} />
          <p>
            <b>New word: baseline.</b> What you counted before you changed anything. Without it, nobody can prove that you helped.
          </p>
        </div>
        <div className="tray-side">
          <table className="evidence tight numbers-right">
            <thead>
              <tr>
                <th scope="col">In two hours</th>
                <th scope="col">Before</th>
                <th scope="col">After</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">Times Gus was stopped</th><td>{trips.length}</td><td>{left.length}</td></tr>
              <tr><th scope="row">Dana was away</th><td>{awayOf(before)} min</td><td>{awayOf(after)} min</td></tr>
              <tr><th scope="row">Customers who gave up</th><td>{lostVisitors(problem, trips).length}</td><td>{lostVisitors(problem, left).length}</td></tr>
            </tbody>
          </table>
          {proof.kept ? (
            <>
              <p>
                After {WEEKS} weeks: <b>${money}</b> for {hours} hours of your time, <b>${hourly}</b> an hour. A bigger promise earns more, a smaller system leaves you time for the next client.
              </p>
              <NextStop after="morning" />
              <HintsUsed puzzles={['morning']} />
              <Simplified text={morningSimplified} />
              <div className="row">
                <button type="button" className="button pale" onClick={() => { anotherMorning(false); go(0); }}>
                  Another morning
                </button>
                <button type="button" className="button pale" onClick={() => { anotherMorning(true); go(0); }}>
                  The same one again
                </button>
              </div>
            </>
          ) : (
            <>
              <p>Real customers met this system, so the second half gets ${BAD_MORNING} smaller. You can repair it, or promise something else.</p>
              <div className="row">
                <button type="button" className="button yellow" onClick={() => { tryAgain(false); go(3); }}>
                  Change what you built
                </button>
                <button type="button" className="button pale" onClick={() => { tryAgain(true); go(2); }}>
                  Make another promise
                </button>
              </div>
              <NextStop after="morning" tone="light" />
            </>
          )}
        </div>
      </section>
    </>
  );
}
