import { useState } from 'react';
import { callOf } from '../../game/yesterday';
import { isOpen, isPassed, nextDay, nextLevel, starsFor } from '../../game/progress';
import { LEVELS, newGame, packBags, updateGame, useGame, type PlayableLevel, type Progress } from '../../game/store';
import { contracts } from '../../levels/contracts';
import { debugPerson, debugPlace } from '../../levels/debug';
import { directors } from '../../levels/deal';
import { firmPortrait } from '../../levels/firm';
import { incidentPlace } from '../../levels/incident';
import { CONTRACTS } from '../../levels/contracts/contract';
import { levelInfo } from '../../levels/level-info';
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

/** The names of the districts are part of the drawing, so they are translated here, together with the size of their signs. */
const districtsHere = currentLanguage() === 'en' ? districts : districts.replace(
  /<rect x="\d+" (y="-?\d+") width="\d+" ([^>]*)><\/rect><text x="(\d+)"([^>]*)>([^<]+)</g,
  (_, y: string, rect: string, middle: string, style: string, name: string) => {
    const text = tr(name);
    const width = Math.round(text.length * 7.8 + 30);
    return `<rect x="${Number(middle) - width / 2}" ${y} width="${width}" ${rect}></rect><text x="${middle}"${style}>${text}<`;
  },
);

const countStars = (game: Progress, level: PlayableLevel) => starsFor(game, level).filter((star) => star.earned).length;

export function CityOverview() {
  const game = useGame();
  const [confirming, setConfirming] = useState(false);
  const built = LEVELS.filter((level) => isPassed(game, level)).map((level) => `built-${level}`);
  const stars = LEVELS.reduce((sum, level) => sum + countStars(game, level), 0);
  const starsPerLevel = starsFor(game, 1).length;

  return (
    <div className="screen on-blue">
      <ScreenHead title="Your city" note={`${built.length} of 6 districts, ${stars} of ${LEVELS.length * starsPerLevel} stars${game.visiting ? '. You are visiting: every level is open.' : ''}`}>
        <LanguageSwitch />
        <LinkButton to="#/client" tone="light">Client brief</LinkButton>
        <LinkButton to="#/codex" tone="light">AI Codex</LinkButton>
      </ScreenHead>
      <div
        className={`districts ${built.join(' ')}`}
        role="img"
        aria-label={`City map, ${built.length} of 6 districts built`}
        // Our own drawing, bundled with the game.
        dangerouslySetInnerHTML={{ __html: districtsHere }}
      />
      <MorningCard />
      <WeeksCard />
      <YesterdayCard />
      <HolidayCard />
      <PartCard />
      <FrankCard />
      <Contracts />
      <Live />
      <section className="card yellow frank-card">
        <div>
          <h2>The city in 3D: a first look</h2>
          <p>How your city could look one day. Walk around, wait for the evening, follow one request. It is only a test of the look, without rules.</p>
        </div>
        <LinkButton to="#/quarter">Look around</LinkButton>
      </section>
      <h2>Training</h2>
      <ol className="levels">
        {levelInfo.map(({ id, name, problem }) => {
          const passed = isPassed(game, id);
          const open = isOpen(game, id);
          const earned = countStars(game, id);
          return (
            <li key={id}>
              <a href={`#/level/${id}`} className={passed ? 'passed' : open ? 'open' : ''}>
                <b>
                  {id}. {name}
                </b>
                <span>{problem}</span>
                <strong>
                  {passed ? `Passed, ${earned} of ${starsPerLevel} stars` : open ? 'Play' : `Closed: finish level ${id - 1}`}
                </strong>
              </a>
            </li>
          );
        })}
      </ol>
      {nextLevel(game) === null && (
        <section className="card yellow">
          <h2>The whole city works</h2>
          <p>
            You know what a token is, what fits in a context window, when to look things up and when to let an agent act.
            {!game.visiting && ' The six real missions are yours to build whenever you like. Show those to people, not this game.'}
          </p>
        </section>
      )}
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
    </div>
  );
}

/** The first step of a firm of your own. */
function MorningCard() {
  const { solved, best, run, watched, signed } = useGame((game) => game.morning);
  return (
    <section className="card mint frank-card">
      <img src={frank} alt="" />
      <div>
        <h2>Your first client: a morning at Frank’s</h2>
        <p>You start with $0. Nobody tells you what is wrong: watch the garage, find the problem, sell a solution, build it and prove that it works.</p>
        {best.money !== null && best.hourly !== null && (
          <p>
            Your records after ten weeks: <b>${best.money}</b> in all, <b>${best.hourly}</b> an hour. Problems solved: {solved.length} of 2.
          </p>
        )}
      </div>
      <LinkButton to="#/morning">{signed || watched.length || run > 0 ? 'Go on' : 'Walk in'}</LinkButton>
    </section>
  );
}

/** Two clients, four weeks and a rent. */
function YesterdayCard() {
  const { steps, finished, solved } = useGame((game) => game.yesterday);
  return (
    <section className="card mint frank-card">
      <Portrait name="Nora" look={noraLook} />
      <div>
        <h2>Week 5: it worked yesterday</h2>
        <p>A client calls. The test is green, you changed nothing, and still the day was lost. Find out what changed, read the repair and decide when it may start again.</p>
        {finished > 0 && <p>Reasons found: {solved.length} of {CAUSES.length}.</p>}
      </div>
      <LinkButton to="#/yesterday">{steps.length || finished > 0 ? 'Go on' : 'Answer the phone'}</LinkButton>
    </section>
  );
}

function HolidayCard() {
  const { steps, finished, solved } = useGame((game) => game.holiday);
  const isPacked = useGame((game) => game.holiday.from !== null || !callOf(game.yesterday).result);
  return (
    <section className="card mint frank-card">
      <Lake />
      <div>
        <h2>Week 7: the holiday</h2>
        <p>Five days at a lake without signal. Your system works, but how much of the work is still you? Hand it over, rehearse a day, and then leave.</p>
        {finished > 0 && <p>Weeks away that went well: {solved.length} of {TROUBLES.length}.</p>}
      </div>
      <a className="button dark" href="#/holiday" onClick={isPacked ? undefined : packBags}>{steps.length || finished > 0 ? 'Go on' : 'Pack your bags'}</a>
    </section>
  );
}

function PartCard() {
  const { steps, finished, kept } = useGame((game) => game.part);
  return (
    <section className="card mint frank-card">
      <Portrait name="Nora" look={noraLook} />
      <div>
        <h2>Chapter 2: the wrong part</h2>
        <p>Two brake pads look the same, and your system sent the wrong one. Follow it, change one thing, and see what else changes with it. Then make a promise and keep it.</p>
        {finished > 0 && <p>Promises kept until the end: {kept.length} of {PROMISES.length}.</p>}
      </div>
      <LinkButton to="#/part">{steps.length || finished > 0 ? 'Go on' : 'Look at the part'}</LinkButton>
    </section>
  );
}

function WeeksCard() {
  const { moves, finished, best } = useGame((game) => game.weeks);
  return (
    <section className="card mint frank-card">
      <Portrait name="Nora" look={noraLook} />
      <div>
        <h2>Your first four weeks</h2>
        <p>Two shops, 30 hours a week and no money. Choose whom to visit, what to sell and what to refuse. Then see if your firm still stands in week 12.</p>
        {best.now !== null && best.later !== null && (
          <p>
            Your records: <b>{best.now < 0 ? `−$${-best.now}` : `$${best.now}`}</b> after week 4, <b>{best.later < 0 ? `−$${-best.later}` : `$${best.later}`}</b> after week 12.
          </p>
        )}
      </div>
      <LinkButton to="#/weeks">{moves.length || finished > 0 ? 'Go on' : 'Open your firm'}</LinkButton>
    </section>
  );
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
      <h2>More clients</h2>
      <p>Each one has another kind of problem. Take them in any order, but a week at Frank’s is a good warm-up.</p>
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
