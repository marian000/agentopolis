import type { ReactNode } from 'react';
import { openJobs } from '../../game/practice';
import { useGame } from '../../game/store';

const screens = [
  ['incident', 'Crisis'],
  ['deal', 'Promise'],
  ['firm', 'Firm'],
  ['debug', 'Code'],
] as const;

/** The top of the screens where decisions follow each other: the crisis, the deal, the firm and the broken programs. */
export function LiveHead({ title, here, children }: { title: string; here: `#/${(typeof screens)[number][0]}`; children?: ReactNode }) {
  const game = useGame();
  const open = openJobs(game);
  // Only the jobs that have opened. The one on the screen is always there.
  const tabs = screens.filter(([id]) => here === `#/${id}` || open.some((job) => job.id === id));
  return (
    <header className="day-head">
      <h1>{title}</h1>
      {children}
      <nav aria-label="More to decide">
        {tabs.length > 1 && tabs.map(([id, name]) => (
          <a key={id} href={`#/${id}`} aria-current={here === `#/${id}` ? 'page' : undefined}>
            {name}
          </a>
        ))}
        <a href="#/codex">Codex</a>
        <a href="#/city">Your city</a>
      </nav>
    </header>
  );
}

/** A choice with a second line. `side` says what it costs. */
export function Choice({ name, note, side, on, disabled, onClick }: {
  name: string;
  note?: string;
  side?: string;
  on: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" className="plan-card" aria-pressed={on} disabled={disabled} onClick={onClick}>
      <span>
        <b>{name}</b>
        {note && <small>{note}</small>}
      </span>
      {side && <b className="hours">{side}</b>}
    </button>
  );
}

/** What is not true in here, said at the end of every game. */
export function Simplified({ text }: { text: string }) {
  return (
    <details>
      <summary>What we simplified</summary>
      <p>{text} All people and numbers are made up.</p>
    </details>
  );
}
