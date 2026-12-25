import { useState, type ReactNode } from 'react';
import { isPassed, nextDay, starsFor } from '../../game/progress';
import { canWait, doorOf, enter, isDone, nextStop, putOff } from '../../game/road';
import { LEVELS, newGame, updateGame, useGame, type Progress } from '../../game/store';
import { contracts } from '../../levels/contracts';
import { debugPerson, debugPlace } from '../../levels/debug';
import { directors } from '../../levels/deal';
import { firmPortrait } from '../../levels/firm';
import { incidentPlace } from '../../levels/incident';
import { CONTRACTS } from '../../levels/contracts/contract';
import { road, type Stop } from '../../levels/road';
import { noraLook } from '../../levels/weeks';
import { currentLanguage, tr } from '../../i18n/translate';
import { signed } from '../format';
import { TROUBLES } from '../../sim/holiday';
import { PROMISES } from '../../sim/part';
import { CAUSES } from '../../sim/yesterday';
import districts from '../art/districts.svg?raw';
import frank from '../art/frank.svg';
import { Portrait } from '../contracts/Portrait';
import { Lake } from '../holiday/Lake';
import { LanguageSwitch, LinkButton, ScreenHead } from '../parts';
import { StopButton } from '../road/NextStop';

const dollars = (amount: number) => (amount < 0 ? `−$${-amount}` : `$${amount}`);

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
const opened = { practice: false, all: false };

const Fold = ({ id, title, note, children }: { id: keyof typeof opened; title: string; note: string; children: ReactNode }) => (
  <details className="city-fold" open={opened[id]} onToggle={(event) => { opened[id] = event.currentTarget.open; }}>
    <summary><b>{title}</b> <span>{note}</span></summary>
    <div>{children}</div>
  </details>
);

export function CityOverview() {
  const game = useGame();
  const [confirming, setConfirming] = useState(false);
  const built = LEVELS.filter((level) => isPassed(game, level)).map((level) => `built-${level}`);
  const now = nextStop(game);
  const done = road.filter((stop) => isDone(game, stop));
  const number = now ? road.indexOf(now) + 1 : road.length;

  return (
    <div className="screen on-blue city">
      <ScreenHead title="Your city" note={game.visiting ? 'You are visiting. Nothing here touches your own game.' : ''}>
        <LanguageSwitch />
        <LinkButton to="#/codex" tone="light">AI Codex</LinkButton>
      </ScreenHead>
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
          const state = stop === now ? 'now' : isDone(game, stop) ? 'done' : game.later.includes(stop.id) ? 'later' : 'ahead';
          return (
            <li key={stop.id} className={`${state} ${'level' in stop ? 'lesson' : 'story-stop'}`} aria-current={stop === now ? 'step' : undefined}>
              <i aria-hidden="true">{state === 'done' ? '✓' : ''}</i>
              <span>{stop.title}</span>
              <span className="visually-hidden">{stateNames[state]}</span>
            </li>
          );
        })}
      </ol>
      {(done.length > 0 || game.visiting) && (
        <Fold id="practice" title="Practice" note="Other clients, whenever you like. Their money does not reach your firm.">
          <FrankCard />
          <Contracts />
          <Live />
        </Fold>
      )}
      <Fold id="all" title="Every stop" note="Play one again, or jump ahead.">
        <ol className="levels">
          {road.map((stop) => (
            <li key={stop.id}>
              <a href={doorOf(game, stop)} onClick={() => enter(stop)} className={isDone(game, stop) ? 'passed' : stop === now ? 'open' : ''}>
                <b>{stop.title}</b>
                <span>{'level' in stop ? 'Lesson' : 'Your story'}</span>
                <strong><StopState game={game} stop={stop} /></strong>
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
                  updateGame(newGame);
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

const stateNames = { now: 'You are here', done: 'Done', later: 'Put off', ahead: 'Ahead' } as const;

function StopFace({ stop }: { stop: Stop }) {
  if (stop.id === 'holiday') return <Lake />;
  if (stop.id === 'weeks' || stop.id === 'yesterday' || stop.id === 'part') return <Portrait name="Nora" look={noraLook} />;
  return <img src={frank} alt="" />;
}

/** Finished is one thing, how well it went is another. */
function StopState({ game, stop }: { game: Progress; stop: Stop }) {
  if (!isDone(game, stop)) return game.later.includes(stop.id) ? 'Put off' : 'Not yet';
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
    default: {
      const stars = starsFor(game, stop.level);
      return <>Done, {stars.filter((star) => star.earned).length} of {stars.length} stars</>;
    }
  }
}

function FrankCard() {
  const game = useGame();
  const day = nextDay(game);
  const { best, closed } = game.frank;
  return (
    <section className="card yellow frank-card">
      <img src={frank} alt="" />
      <div>
        <h2>A week at Frank’s</h2>
        <p>Your agents write the code. You decide what they should do, check their work and pay the bill. Three days, then it snows.</p>
        {best.week !== null && (
          <p>
            Your records: <b>{best.week}</b> after the first week
            {best.snow !== null && (
              <>
                , <b>{best.snow}</b> after the snow
              </>
            )}
            .
          </p>
        )}
      </div>
      <LinkButton to={day ? `#/frank/${day}` : '#/frank/week'}>
        {day === null ? 'See your week' : closed.length || best.week !== null ? `Play day ${day}` : 'Start day 1'}
      </LinkButton>
    </section>
  );
}

function Contracts() {
  const work = useGame((game) => game.contracts);
  return (
    <section className="contracts" aria-label="Contracts">
      <h2>One plan, two seasons</h2>
      <p>Each one has another kind of problem. Take them in any order.</p>
      <ul>
        {CONTRACTS.map((id) => {
          const { client, person, portrait, title } = contracts[id];
          const best = work[id]?.best;
          const isDone = best !== undefined && best.now !== null;
          return (
            <li key={id}>
              <a href={`#/contract/${id}`}>
                <Portrait name={person} look={portrait} />
                <span>
                  <b>{client}</b>
                  <span>{title}</span>
                  <strong>
                    {isDone ? `Best: ${signed(best.now!)} now${best.later === null ? '' : `, ${signed(best.later)} later`}` : work[id] ? 'Started' : 'New'}
                  </strong>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Decisions that follow each other, instead of one plan. */
function Live() {
  const { incident, deal, firm, debug } = useGame();
  const repaired = Object.values(debug.best).filter((one) => one !== null).length;
  const deals = Object.values(deal.best).filter((one) => one !== null).length;
  const items = [
    {
      to: '#/incident', name: 'Grace', look: incidentPlace.portrait, client: 'Harbor Hotel', title: 'The phone rings: a crisis, quarter by quarter',
      state: incident.finished ? `${incident.finished} ${incident.finished === 1 ? 'call' : 'calls'} finished` : incident.first.length ? 'Started' : 'New',
    },
    {
      to: '#/deal', name: directors.board.name, look: directors.board.portrait, client: 'Sky Travel', title: 'What do you promise?',
      state: deals ? `Deals with ${deals} of 2 directors` : deal.asked.length || deal.offers.length ? 'Started' : 'New',
    },
    {
      to: '#/firm', name: 'Sofia', look: firmPortrait, client: 'Your firm', title: 'Three months, three clients, one bank',
      state: firm.best.now !== null ? `Best: ${signed(firm.best.now)} now${firm.best.later === null ? '' : `, ${signed(firm.best.later)} later`}` : firm.closed || firm.plan.signed.length ? 'Started' : 'New',
    },
    {
      to: '#/debug', name: debugPerson, look: debugPlace.portrait, client: 'Willow Vet', title: 'Find the line: three broken programs',
      state: repaired ? `Repaired: ${repaired} of 3` : debug.fixes.length || Object.values(debug.badDays).some(Boolean) ? 'Started' : 'New',
    },
  ];
  return (
    <section className="contracts" aria-label="Decide step by step">
      <h2>Decide step by step</h2>
      <p>No plan for the whole job here. You decide, something happens, you decide again. Best after a few clients.</p>
      <ul>
        {items.map(({ to, name, look, client, title, state }) => (
          <li key={to}>
            <a href={to}>
              <Portrait name={name} look={look} />
              <span>
                <b>{client}</b>
                <span>{title}</span>
                <strong>{state}</strong>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
