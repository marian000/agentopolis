import { useState, type ReactNode } from 'react';
import { cityHere } from '../../game/district';
import { clientsOf, doorOfJob, isContract, jobState, newJobs, nextGroup, openJobs } from '../../game/practice';
import { isPassed, starsFor } from '../../game/progress';
import { stateOf as stateOfConstruction, useConstruction } from '../../game/construction';
import { stateOf as stateOfPilot, usePilot } from '../../game/pilot';
import { stateOf as stateOfBrightwater, useBrightwater } from '../../game/brightwater';
import { stateOf as stateOfCareer, useCareer } from '../../game/career';
import { stateOf as stateOfKeystone, useKeystone } from '../../game/keystone';
import { stateOf as stateOfBluebird, useBluebird } from '../../game/bluebird';
import type { State } from '../../game/reset';
import { stateOf as stateOfHarbor, useHarbor } from '../../game/harbor';
import { stateOf as stateOfCedar, useCedar } from '../../game/cedar';
import { stateOf as stateOfFairview, useFairview } from '../../game/fairview';
import { stateOf as stateOfWestbridge, useWestbridge } from '../../game/westbridge';
import { stateOf as stateOfSummit, useSummit } from '../../game/summit';
import { stateOf as stateOfRedwood, useRedwood } from '../../game/redwood';
import { stateOf as stateOfNorthline, useNorthline } from '../../game/northline';
import { canWait, doorOf, enter, isDone, nextStop, putOff } from '../../game/road';
import { LEVELS, newGame, updateGame, useGame, type Progress } from '../../game/store';
import { incidentPlace } from '../../levels/incident';
import { practice, type JobId } from '../../levels/practice';
import { debugPerson, debugPlace } from '../../levels/debug';
import { road, type Stop } from '../../levels/road';
import { doraLook } from '../../levels/rollout';
import { noraLook } from '../../levels/weeks';
import { currentLanguage, tr } from '../../i18n/translate';
import { signed } from '../format';
import { TROUBLES } from '../../sim/holiday';
import { PROMISES } from '../../sim/part';
import { CAUSES } from '../../sim/yesterday';
import districts from '../art/districts.svg?raw';
import frank from '../art/frank.svg';
import { Portrait } from '../contracts/Portrait';
import { CityLine } from '../district/CityLine';
import { Lake } from '../holiday/Lake';
import { ScreenHead } from '../parts';
import { StopButton } from '../road/NextStop';

const dollars = (amount: number) => `${amount < 0 ? '−' : ''}$${Math.abs(amount).toLocaleString('en-US')}`;

/** The names of the districts are part of the drawing, so they are translated here, together with the size of their signs. */
const districtsHere = currentLanguage() === 'en' ? districts : districts.replace(
  /<rect x="\d+" (y="-?\d+") width="\d+" ([^>]*)><\/rect><text x="(\d+)"([^>]*)>([^<]+)</g,
  (_, y: string, rect: string, middle: string, style: string, name: string) => {
    const text = tr(name);
    const width = Math.round(text.length * 7.8 + 30);
    return `<rect x="${Number(middle) - width / 2}" ${y} width="${width}" ${rect}></rect><text x="${middle}"${style}>${text}<`;
  },
);

/** Which lists are open. It stays while the player visits a job and comes back. */
const northlineState = { new: 'New', open: 'In progress', done: 'Done' } as const;
const opened = { practice: false, all: false, everything: false };

const Fold = ({ id, title, badge, note, children }: { id: 'practice' | 'all'; title: string; badge?: string; note: string; children: ReactNode }) => (
  <details className="city-fold" open={opened[id]} onToggle={(event) => { opened[id] = event.currentTarget.open; }}>
    <summary><b>{title}</b> {badge && <strong>{badge}</strong>} <span>{note}</span></summary>
    <div>{children}</div>
  </details>
);

export function CityOverview() {
  const game = useGame();
  const [confirming, setConfirming] = useState(false);
  const built = LEVELS.filter((level) => isPassed(game, level)).map((level) => `built-${level}`);
  const now = nextStop(game);
  const northline = useNorthline();
  const construction = stateOfConstruction(useConstruction());
  const pilot = stateOfPilot(usePilot());
  const brightwater = stateOfBrightwater(useBrightwater());
  const redwood = stateOfRedwood(useRedwood());
  const summit = stateOfSummit(useSummit());
  const keystone = stateOfKeystone(useKeystone());
  const westbridge = stateOfWestbridge(useWestbridge());
  const bluebird = stateOfBluebird(useBluebird());
  const harbor = stateOfHarbor(useHarbor());
  const cedar = stateOfCedar(useCedar());
  const fairview = stateOfFairview(useFairview());
  const career = stateOfCareer(useCareer());
  /** Finished now, or before the player started it over. */
  const isOver = (id: string, state: State) => state === 'done' || game.replayed.includes(`#/${id}`);
  const shown = (id: string, state: State): State => (state === 'new' && isOver(id, state) ? 'done' : state);
  const done = road.filter((stop) => isDone(game, stop));
  const [district] = useState(cityHere);
  const knowsWeeks = done.some(({ id }) => id === 'weeks');
  const fresh = newJobs(game).length;
  const number = now ? road.indexOf(now) + 1 : road.length;

  return (
    <div className="screen on-blue city">
      <ScreenHead title="Your city" note={game.visiting ? 'You are visiting. Nothing here touches your own game.' : ''} />
      <div
        className={`districts ${built.join(' ')}`}
        role="img"
        aria-label={`City map, ${built.length} of 6 districts built`}
        // Our own drawing, bundled with the game.
        dangerouslySetInnerHTML={{ __html: districtsHere }}
      />
      <section className="card now-card" aria-label="What comes next">
        {now ? (
          <>
            <StopFace stop={now} />
            <div>
              <small>{'level' in now ? 'Lesson' : 'Your story'}, stop {number} of {road.length}</small>
              <h2>{now.title}</h2>
              <p>{now.why}</p>
            </div>
            <div className="now-buttons">
              <StopButton stop={now} />
              {'level' in now && canWait(game, now) && <button type="button" className="text-button" onClick={() => putOff(now.id)}>Later</button>}
            </div>
          </>
        ) : (
          <div>
            <h2>You have reached the end of the road, for now</h2>
            <p>You found clients, built for them, repaired it and kept your promises, or you know why not. Play any stop again, or help the other clients.</p>
          </div>
        )}
      </section>
      <ol className="road" aria-label="Your road">
        {road.map((stop) => {
          const state = stateOf(game, stop, now);
          return (
            <li key={stop.id} className={`${state} ${'level' in stop ? 'lesson' : 'story-stop'}`} aria-current={stop === now ? 'step' : undefined}>
              <i aria-hidden="true">{state === 'done' ? '✓' : ''}</i>
              <span>{stop.title}</span>
              <span className="visually-hidden">{stateNames[state]}</span>
            </li>
          );
        })}
      </ol>
      <div className="city-doors">
        <a className="city-door" href="#/district">
          <b>Your district</b> <strong>{district.what === 'city' ? 'In progress' : 'New'}</strong>{' '}
          {district.what === 'city' ? <CityLine city={district.city} /> : <span>A firm without an end, on one street. {knowsWeeks ? 'It has its own save, and your story is not touched.' : 'It is easier after “Your first four weeks” in your story.'}</span>}
        </a>
        <a className="city-door" href="#/northline">
          <b>Northline Freight</b> <strong>{northlineState[shown('northline', stateOfNorthline(northline))]}</strong>{' '}
          <span>For grown-ups: ten working days as a forward deployed engineer at one client.</span>
        </a>
        {(construction !== 'new' || isOver('northline', stateOfNorthline(northline))) && (
          <a className="city-door" href="#/construction">
            <b>Northline Freight: the construction</b> <strong>{northlineState[shown('construction', construction)]}</strong>{' '}
            <span>For grown-ups: agents build what you recommended, and you decide what it may do.</span>
          </a>
        )}
        {(pilot !== 'new' || isOver('construction', construction)) && (
          <a className="city-door" href="#/pilot">
            <b>Northline Freight: the pilot</b> <strong>{northlineState[shown('pilot', pilot)]}</strong>{' '}
            <span>For grown-ups: the report is green. Find out who does the work that it does not count.</span>
          </a>
        )}
        {(brightwater !== 'new' || isOver('pilot', pilot)) && (
          <a className="city-door" href="#/brightwater">
            <b>Brightwater Residential</b> <strong>{northlineState[shown('brightwater', brightwater)]}</strong>{' '}
            <span>For grown-ups: a second client, and a folder of genuine papers. Which one decides?</span>
          </a>
        )}
        {(redwood !== 'new' || isOver('brightwater', brightwater)) && (
          <a className="city-door" href="#/redwood">
            <b>Redwood Print</b> <strong>{northlineState[shown('redwood', redwood)]}</strong>{' '}
            <span>For grown-ups: a director asks for an AI. You have one hour to find out where the time really goes.</span>
          </a>
        )}
        {(summit !== 'new' || isOver('redwood', redwood)) && (
          <a className="city-door" href="#/summit">
            <b>Summit Home Warranty</b> <strong>{northlineState[shown('summit', summit)]}</strong>{' '}
            <span>For grown-ups: a system that works, and nobody who knows why. What may you take out?</span>
          </a>
        )}
        {(keystone !== 'new' || isOver('summit', summit)) && (
          <a className="city-door" href="#/keystone">
            <b>Keystone Supply</b> <strong>{northlineState[shown('keystone', keystone)]}</strong>{' '}
            <span>For grown-ups: an agent asks for payments, and every check is green. Who wrote it down first?</span>
          </a>
        )}
        {(westbridge !== 'new' || isOver('keystone', keystone)) && (
          <a className="city-door" href="#/westbridge">
            <b>Westbridge Furniture</b> <strong>{northlineState[shown('westbridge', westbridge)]}</strong>{' '}
            <span>For grown-ups: 37 of 40 answers are right, and nobody ever wrote down what right means.</span>
          </a>
        )}
        {(bluebird !== 'new' || isOver('westbridge', westbridge)) && (
          <a className="city-door" href="#/bluebird">
            <b>Bluebird Travel</b> <strong>{northlineState[shown('bluebird', bluebird)]}</strong>{' '}
            <span>For grown-ups: every step of an agent succeeds, it stops halfway, and somebody has no bed.</span>
          </a>
        )}
        {(harbor !== 'new' || isOver('bluebird', bluebird)) && (
          <a className="city-door" href="#/harbor">
            <b>Harbor Appliances</b> <strong>{northlineState[shown('harbor', harbor)]}</strong>{' '}
            <span>For grown-ups: a reply takes two minutes less, and nobody knows whether that was the assistant.</span>
          </a>
        )}
        {(cedar !== 'new' || isOver('harbor', harbor)) && (
          <a className="city-door" href="#/cedar">
            <b>Cedar Basin Electric</b> <strong>{northlineState[shown('cedar', cedar)]}</strong>{' '}
            <span>For grown-ups: a person approves every action of an agent, and cannot see which one is wrong.</span>
          </a>
        )}
        {(fairview !== 'new' || isOver('cedar', cedar)) && (
          <a className="city-door" href="#/fairview">
            <b>Fairview Title</b> <strong>{northlineState[shown('fairview', fairview)]}</strong>{' '}
            <span>For grown-ups: a short case. Two deeds are wrong in a register that is 97% sure. Which one do you look at next?</span>
          </a>
        )}
        {(career !== 'new' || isOver('redwood', redwood)) && (
          <a className="city-door" href="#/career">
            <b>On your own</b> <strong>{northlineState[career]}</strong>{' '}
            <span>For grown-ups: new clients every month, without an end. What you leave behind comes back to you.</span>
          </a>
        )}
      </div>
      {(done.length > 0 || game.visiting) && (
        <Fold id="practice" title="Practice" badge={fresh ? `${fresh} new` : undefined} note="Other clients, whenever you like. Their money does not reach your firm.">
          <Practice />
        </Fold>
      )}
      <Fold id="all" title="Every stop" note="Play one again, or jump ahead.">
        <ol className="levels">
          {road.map((stop) => (
            <li key={stop.id}>
              <a href={doorOf(game, stop)} onClick={() => enter(stop)} className={isDone(game, stop) ? 'passed' : stop === now ? 'open' : ''}>
                <b>{stop.title}</b>
                <span>{'level' in stop ? 'Lesson' : 'Your story'}</span>
                <strong><StopState game={game} stop={stop} now={now} /></strong>
              </a>
            </li>
          ))}
          <li>
            <a href="#/quarter">
              <b>The city in 3D: a first look</b>
              <span>How your city could look one day. It has no rules yet.</span>
              <strong>Look around</strong>
            </a>
          </li>
        </ol>
        <div className="row reset">
          {confirming ? (
            <>
              <span>This deletes your progress, your city and your links. It cannot be undone.</span>
              <button
                type="button"
                className="button yellow"
                onClick={() => {
                  // The clients with a save of their own are not deleted here, so what was finished there stays.
                  updateGame({ ...newGame, replayed: game.replayed.filter((one) => one.startsWith('#')) });
                  setConfirming(false);
                }}
              >
                Delete everything
              </button>
              <button type="button" className="button light" onClick={() => setConfirming(false)}>
                Keep it
              </button>
            </>
          ) : (
            <button type="button" className="text-button" onClick={() => setConfirming(true)}>
              Start the game over
            </button>
          )}
        </div>
      </Fold>
    </div>
  );
}

const stateOf = (game: Progress, stop: Stop, now: Stop | null) =>
  stop === now ? 'now' : isDone(game, stop) ? 'done' : game.later.includes(stop.id) ? 'later' : 'ahead';
/** The same few words for every stop and every job. */
const stateNames = { now: 'Next stop', done: 'Done', later: 'Later', ahead: 'New' } as const;

function StopFace({ stop }: { stop: Stop }) {
  if (stop.id === 'holiday') return <Lake />;
  if (stop.id === 'weeks' || stop.id === 'yesterday' || stop.id === 'part') return <Portrait name="Nora" look={noraLook} />;
  if (stop.id === 'phones' || stop.id === 'change') return <Portrait name="Grace" look={incidentPlace.portrait} />;
  if (stop.id === 'doors') return <Portrait name={debugPerson} look={debugPlace.portrait} />;
  if (stop.id === 'rollout') return <Portrait name="Dora" look={doraLook} />;
  return <img src={frank} alt="" />;
}

/** Finished is one thing, how well it went is another. */
function StopState({ game, stop, now }: { game: Progress; stop: Stop; now: Stop | null }) {
  if (!isDone(game, stop)) return <>{stateNames[stateOf(game, stop, now)]}</>;
  switch (stop.id) {
    case 'morning':
      return <>Done. Problems solved: {game.morning.solved.length} of 2</>;
    case 'weeks':
      return <>Done. Best: {dollars(game.weeks.best.later ?? 0)} after week 12</>;
    case 'yesterday':
      return <>Done. Reasons found: {game.yesterday.solved.length} of {CAUSES.length}</>;
    case 'holiday':
      return <>Done. Weeks away that went well: {game.holiday.solved.length} of {TROUBLES.length}</>;
    case 'part':
      return <>Done. Promises kept until the end: {game.part.kept.length} of {PROMISES.length}</>;
    case 'twice':
      return <>Done. Best: {dollars(game.twice.best ?? 0)} after six weeks</>;
    case 'phones':
      return <>Done. Best: {dollars(game.phones.best ?? 0)} saved in two Fridays</>;
    case 'change':
      return <>Done. Best: {dollars(game.change.best ?? 0)} in one release</>;
    case 'doors':
      return <>Done. Best: {dollars(game.doors.best ?? 0)} in one week</>;
    case 'rollout':
      return <>Done. Best: {dollars(game.rollout.best ?? 0)} in two quarters</>;
    default: {
      const stars = starsFor(game, stop.level);
      return <>Done. Stars: {stars.filter((star) => star.earned).length} of {stars.length}</>;
    }
  }
}

/** The other clients. New ones open after an episode, but nobody has to wait for them. */
function Practice() {
  const game = useGame();
  const [everything, setEverything] = useState(opened.everything);
  const group = everything ? null : nextGroup(game);
  return (
    <>
      <ul className="jobs">
        {(everything ? practice : openJobs(game)).map(({ id, client, title, person, look }) => (
          <li key={id}>
            <a href={doorOfJob(game, id)}>
              {look ? <Portrait name={person} look={look} /> : <img className="portrait" src={frank} alt="" />}
              <span>
                <b>{client}</b>
                <span>{title}</span>
                <strong>{jobNote(game, id)}</strong>
              </span>
            </a>
          </li>
        ))}
      </ul>
      {group && (
        <div className="row">
          <p>After “{group.stop.title}”: {clientsOf(group.jobs).join(', ')}.</p>
          <button type="button" className="text-button" onClick={() => { opened.everything = true; setEverything(true); }}>Show them all now</button>
        </div>
      )}
    </>
  );
}

const nowAndLater = ({ now, later }: { now: number | null; later: number | null }) => `Done. Best: ${signed(now ?? 0)} now${later === null ? '' : `, ${signed(later)} later`}`;

function jobNote(game: Progress, id: JobId): string {
  const state = jobState(game, id);
  if (state !== 'done') return state === 'new' ? 'New' : 'In progress';
  if (isContract(id)) return nowAndLater(game.contracts[id]!.best);
  const played = (best: object) => Object.values(best).filter((one) => one !== null).length;
  switch (id) {
    case 'frank':
      return nowAndLater({ now: game.frank.best.week, later: game.frank.best.snow });
    case 'firm':
      return nowAndLater(game.firm.best);
    case 'incident':
      return `Done. Phone calls: ${game.incident.finished}`;
    case 'deal':
      return `Done. Deals: ${played(game.deal.best)} of 2`;
    case 'debug':
      return `Done. Repaired: ${played(game.debug.best)} of 3`;
  }
}
