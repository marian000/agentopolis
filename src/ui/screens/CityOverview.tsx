import { useState } from 'react';
import { isOpen, isPassed, nextDay, nextLevel, starsFor } from '../../game/progress';
import { LEVELS, newGame, updateGame, useGame, type PlayableLevel, type Progress } from '../../game/store';
import { contracts } from '../../levels/contracts';
import { CONTRACTS } from '../../levels/contracts/contract';
import { levelInfo } from '../../levels/level-info';
import { signed } from '../format';
import districts from '../art/districts.svg?raw';
import frank from '../art/frank.svg';
import { Portrait } from '../contracts/Portrait';
import { LinkButton, ScreenHead } from '../parts';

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
        <LinkButton to="#/client" tone="light">Client brief</LinkButton>
        <LinkButton to="#/codex" tone="light">AI Codex</LinkButton>
      </ScreenHead>
      <div
        className={`districts ${built.join(' ')}`}
        role="img"
        aria-label={`City map, ${built.length} of 6 districts built`}
        // Our own drawing, bundled with the game.
        dangerouslySetInnerHTML={{ __html: districts }}
      />
      <FrankCard />
      <Contracts />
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
