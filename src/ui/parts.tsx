import type { ReactNode } from 'react';
import type { Route } from './route';

export function LinkButton({ to, tone = 'dark', children }: { to: Route; tone?: 'dark' | 'light' | 'yellow'; children: ReactNode }) {
  return (
    <a className={`button ${tone}`} href={to}>
      {children}
    </a>
  );
}

export function ScreenHead({ title, note, children }: { title: string; note?: string; children?: ReactNode }) {
  return (
    <header className="screen-head">
      <h1>{title}</h1>
      {note && <span className="note">{note}</span>}
      <nav>{children}</nav>
    </header>
  );
}

interface MeterProps {
  label: string;
  value: string;
  /** 0 to 1. */
  fill: number;
  goal: number;
  good: boolean;
  goalText: string;
}

export function Meter({ label, value, fill, goal, good, goalText }: MeterProps) {
  return (
    <div className="meter">
      <div className="meter-head">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="meter-bar" aria-hidden="true">
        <div className={good ? 'good' : 'bad'} style={{ width: `${Math.min(1, fill) * 100}%` }} />
        <i style={{ left: `${goal * 100}%` }} />
      </div>
      <small>{goalText}</small>
    </div>
  );
}

export function Star({ earned }: { earned: boolean }) {
  return (
    <svg viewBox="0 0 60 60" className={earned ? 'star earned' : 'star'} aria-hidden="true">
      <path d="M30 3l8 18 19 2-14 13 4 20-17-10-17 10 4-20L3 23l19-2z" />
    </svg>
  );
}
