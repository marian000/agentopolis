import { useState } from 'react';
import { isOpen, isPassed, nextLevel, starsFor } from '../../game/progress';
import { LEVELS, newGame, updateGame, useGame, type PlayableLevel, type Progress } from '../../game/store';
import { levelInfo } from '../../levels/level-info';
import districts from '../art/districts.svg?raw';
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
            {!game.visiting && ' You also have six small projects of your own. Show those to people, not this game.'}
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
