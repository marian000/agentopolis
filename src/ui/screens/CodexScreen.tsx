import { useState } from 'react';
import { isContractDone, isPassed } from '../../game/progress';
import { useGame, type Progress } from '../../game/store';
import { contracts } from '../../levels/contracts';
import { codex, type CodexTerm } from '../../levels/codex';
import { LinkButton, ScreenHead } from '../parts';

const isMine = (game: Progress, { level, day, contract }: CodexTerm) =>
  (level !== undefined && isPassed(game, level)) || (day !== undefined && game.frank.closed.includes(day)) ||
  (contract !== undefined && isContractDone(game, contract));

export function CodexScreen() {
  const game = useGame();
  const [query, setQuery] = useState('');
  const wanted = query.trim().toLowerCase();
  const found = codex.filter(({ term, explanation }) => `${term} ${explanation}`.toLowerCase().includes(wanted));
  const collected = codex.filter((one) => isMine(game, one)).length;

  return (
    <div className="screen on-pale">
      <ScreenHead title="AI Codex" note={`${collected} of ${codex.length} collected`}>
        <LinkButton to="#/city">Your city</LinkButton>
      </ScreenHead>
      <div className="row">
        <label htmlFor="find-term">Find a term</label>
        <input id="find-term" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        <span>White cards are yours: you finished their level, day or contract. You can read the others ahead.</span>
      </div>
      <ul className="terms">
        {found.map((one) => (
          <li key={one.term} className={isMine(game, one) ? 'mine' : ''}>
            <div>
              <b>{one.term}</b>
              <span>{one.level ? `Level ${one.level}` : one.day ? `Day ${one.day}` : contracts[one.contract!].client}</span>
            </div>
            <p>{one.explanation}</p>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p role="status">No term matches. Try “token” or “agent”.</p>}
    </div>
  );
}
