import { useState } from 'react';
import { isOpen, isPassed, starsFor } from '../../game/progress';
import { newGame, updateGame, useGame, type Progress } from '../../game/store';
import districts from '../art/districts.svg?raw';
import { LinkButton, ScreenHead } from '../parts';

const levels = [
  { id: 1, name: 'Inside the LLM', problem: 'What is an AI, anyway?', to: '#/level/1' },
  { id: 2, name: 'Model router', problem: 'Quality against cost', to: '#/level/2' },
  { id: 3, name: 'Context window', problem: 'The AI forgets' },
  { id: 4, name: 'RAG library', problem: 'The AI makes up prices' },
  { id: 5, name: 'Tools and agents', problem: 'The AI books a repair' },
  { id: 6, name: 'Evals lab', problem: 'Prove that it works' },
] as const;

const countStars = (game: Progress, level: 1 | 2) => starsFor(game, level).filter((star) => star.earned).length;

export function CityOverview() {
  const game = useGame();
  const [confirming, setConfirming] = useState(false);
  const built = levels.filter(({ id }) => isPassed(game, id)).map(({ id }) => `built-${id}`);

  return (
    <div className="screen on-blue">
      <ScreenHead title="Your city" note={`${built.length} of 6 districts, ${countStars(game, 1) + countStars(game, 2)} of 6 stars so far`}>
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
        {levels.map((level) => {
          const passed = isPassed(game, level.id);
          const content = (status: string) => (
            <>
              <b>
                {level.id}. {level.name}
              </b>
              <span>{level.problem}</span>
              <strong>{status}</strong>
            </>
          );
          if (!('to' in level)) return <li key={level.id}><div>{content('Not built yet')}</div></li>;
          const stars = countStars(game, level.id);
          return (
            <li key={level.id}>
              <a href={level.to} className={passed ? 'passed' : isOpen(game, level.id) ? 'open' : ''}>
                {content(
                  passed
                    ? `Passed, ${stars} ${stars === 1 ? 'star' : 'stars'}`
                    : isOpen(game, level.id)
                      ? 'Play'
                      : 'Closed: finish level 1',
                )}
              </a>
            </li>
          );
        })}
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
    </div>
  );
}
