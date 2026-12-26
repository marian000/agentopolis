import { useId, type ReactNode } from 'react';
import { isPassed } from '../game/progress';
import { useGame, type PlayableLevel } from '../game/store';
import { chooseLanguage } from '../i18n/language';
import { currentLanguage } from '../i18n/translate';
import frank from './art/frank.svg';
import { road } from '../levels/road';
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

/** Changing the language loads the page again. Everything that matters is saved. */
export const LanguageSwitch = () => (
  <span className="language" role="group" aria-label="Language">
    {([['en', 'English'], ['ro', 'Română']] as const).map(([id, name]) => (
      <button key={id} type="button" lang={id} title={name} aria-label={name} aria-pressed={currentLanguage() === id} onClick={() => chooseLanguage(id)}>
        {id.toUpperCase()}
      </button>
    ))}
  </span>
);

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

/** The top of levels 3 to 6: the name it has on the road, then what Frank wants and what he says if you ask. */
export function LevelHead({ level, quote, questions }: {
  level: PlayableLevel;
  quote: string;
  questions: readonly (readonly [question: string, answer: string])[];
}) {
  const passed = useGame((game) => isPassed(game, level));
  return (
    <>
      <ScreenHead title={road.find((stop) => 'level' in stop && stop.level === level)!.title}>
        {passed && <LinkButton to={`#/report/${level}`}>See the report</LinkButton>}
      </ScreenHead>
      <section className="brief" aria-label="What Frank wants">
        <img src={frank} alt="" />
        <p>“{quote}”</p>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>“{answer}”</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

export function Toggle({ checked, onChange, children }: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{children}</span>
    </label>
  );
}

export function Options<T extends string | number | null>({ label, value, options, onChange }: {
  label: ReactNode;
  value: T;
  options: readonly (readonly [value: T, text: string])[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div className="options" role="group" aria-labelledby={id}>
      <span id={id}>{label}</span>
      <div className="choice">
        {options.map(([option, text]) => (
          <button key={text} type="button" aria-pressed={option === value} onClick={() => onChange(option)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CodeBox({ title, code }: { title: string; code: string }) {
  return (
    <details className="code-box">
      <summary>{title}</summary>
      <pre tabIndex={0}>{code}</pre>
    </details>
  );
}

/** Green or red, and always with a word, so color is never the only sign. */
export const Verdict = ({ good, children }: { good: boolean; children: ReactNode }) => (
  <b className={good ? 'verdict good' : 'verdict bad'}>{children}</b>
);

/** Adds an item to a list, or takes it out. */
export const switchItem = <T,>(list: readonly T[], item: T, on: boolean): T[] =>
  on ? [...list.filter((one) => one !== item), item] : list.filter((one) => one !== item);
