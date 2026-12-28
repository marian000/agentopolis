import { useState } from 'react';
import { isContractDone, isLiveDone, isPassed } from '../../game/progress';
import { useGame, type Progress } from '../../game/store';
import { contracts } from '../../levels/contracts';
import { codex, type CodexTerm, type LiveJob } from '../../levels/codex';
import { levelInfo } from '../../levels/level-info';
import { tr } from '../../i18n/translate';
import { ScreenHead } from '../parts';

const jobs: Readonly<Record<LiveJob, string>> = { incident: 'Harbor Hotel', deal: 'Sky Travel', firm: 'Your firm', debug: 'Willow Vet', morning: 'Frank’s Garage', weeks: 'Your first four weeks', yesterday: 'It worked yesterday', holiday: 'The holiday', part: 'The wrong part', twice: 'Build it twice?', phones: 'Both phones ring', change: 'Someone else’s change', doors: 'Behind closed doors', rollout: 'One quarter' };

const isMine = (game: Progress, { level, day, contract, live }: CodexTerm) =>
  (level !== undefined && isPassed(game, level)) || (day !== undefined && game.frank.closed.includes(day)) ||
  (contract !== undefined && isContractDone(game, contract)) ||
  (live !== undefined && isLiveDone(game, live));

/** Romanian is often typed without its marks: “masina” must find “mașina”. */
const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

export function CodexScreen() {
  const game = useGame();
  const [query, setQuery] = useState('');
  const wanted = plain(query.trim());
  const found = codex.filter(({ term, explanation }) => plain(`${term} ${tr(explanation)}`).includes(wanted));
  const collected = codex.filter((one) => isMine(game, one)).length;

  return (
    <div className="screen on-pale">
      <ScreenHead title="AI Codex" note={`${collected} of ${codex.length} collected`} />
      <div className="row">
        <label htmlFor="find-term">Find a term</label>
        <input id="find-term" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        <span>White cards are yours: you finished their lesson, day or job. You can read the others ahead.</span>
      </div>
      <ul className="terms">
        {found.map((one) => (
          <li key={one.term} className={isMine(game, one) ? 'mine' : ''}>
            <div>
              <b>{one.term}</b>
              <span>{one.level ? levelInfo[one.level - 1]!.name : one.day ? `Day ${one.day}` : one.contract ? contracts[one.contract].client : jobs[one.live!]}</span>
            </div>
            <p>{one.explanation}</p>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p role="status">No term matches. Try “token” or “agent”.</p>}
    </div>
  );
}
