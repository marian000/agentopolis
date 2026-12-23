import { useState } from 'react';
import { isPassed } from '../../game/progress';
import { useGame } from '../../game/store';
import { codex } from '../../levels/codex';
import { LinkButton, ScreenHead } from '../parts';

export function CodexScreen() {
  const game = useGame();
  const [query, setQuery] = useState('');
  const wanted = query.trim().toLowerCase();
  const found = codex.filter(({ term, explanation }) => `${term} ${explanation}`.toLowerCase().includes(wanted));
  const collected = codex.filter(({ level }) => isPassed(game, level)).length;

  return (
    <div className="screen on-pale">
      <ScreenHead title="AI Codex" note={`${collected} of ${codex.length} collected`}>
        <LinkButton to="#/city">Your city</LinkButton>
      </ScreenHead>
      <div className="row">
        <label htmlFor="find-term">Find a term</label>
        <input id="find-term" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        <span>White cards are yours: you passed their level. You can read the others ahead.</span>
      </div>
      <ul className="terms">
        {found.map(({ term, level, explanation }) => (
          <li key={term} className={isPassed(game, level) ? 'mine' : ''}>
            <div>
              <b>{term}</b>
              <span>Level {level}</span>
            </div>
            <p>{explanation}</p>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p role="status">No term matches. Try “token” or “agent”.</p>}
    </div>
  );
}
