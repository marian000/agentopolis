import type { ReactNode } from 'react';

/** The top of the screens where decisions follow each other: the crisis, the deal, the firm and the broken programs. */
export const LiveHead = ({ title, children }: { title: string; children?: ReactNode }) => (
  <header className="day-head">
    <h1>{title}</h1>
    {children}
  </header>
);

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
