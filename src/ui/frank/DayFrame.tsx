import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { creditsAfter, isSafe, moneyFor, snowMoney, total, type MoneyLine } from '../../game/week';
import { isDayOpen, isWeekOver } from '../../game/progress';
import { closeDay, reopenDay, useGame } from '../../game/store';
import { dayStory, type Story } from '../../levels/frank-stories';
import { dayInfo, DAYS, type Day } from '../../levels/frank-week';
import type { Drive } from '../../map/district';
import frank from '../art/frank.svg';
import { LinkButton } from '../parts';
import type { Scene } from './Stage';

export type Phase = 'plan' | 'playing' | 'result';

/** Plays scenes on the map, one at a time. */
export function useScene() {
  const [scene, setScene] = useState<Scene | null>(null);
  const next = useRef(1);
  const play = useCallback((drives: readonly Drive[], onEnd: () => void) => setScene({ id: next.current++, drives, onEnd }), []);
  const skip = useCallback(() => {
    if (!scene || scene.skipped) return;
    setScene({ ...scene, skipped: true });
    scene.onEnd();
  }, [scene]);
  const clear = useCallback(() => setScene(null), []);
  return { scene, play, skip, clear };
}

/** Plan, play the day, see the result. A day that is already over opens on its result. */
export function useDay(day: Day) {
  const closed = useGame(({ frank: work }) => work.closed.includes(day));
  const [phase, setPhase] = useState<Phase>(closed ? 'result' : 'plan');
  return {
    phase,
    start: () => setPhase('playing'),
    finish: () => {
      closeDay(day);
      setPhase('result');
    },
    again: () => {
      reopenDay(day);
      setPhase('plan');
    },
  };
}

export function FrankHead({ title, here }: { title: string; here: Day | 'week' }) {
  const game = useGame();
  const { plan, closed, snow } = game.frank;
  return (
    <header className="day-head">
      <h1>{title}</h1>
      <span>
        Credits <b>{creditsAfter(plan, closed) + (snow ? snowMoney(plan) : 0)}</b>
      </span>
      <nav aria-label="Days at Frank’s">
        {DAYS.map((day) =>
          isDayOpen(game, day) ? (
            <a key={day} href={`#/frank/${day}`} aria-current={here === day ? 'page' : undefined}>
              Day {day}
            </a>
          ) : (
            <span key={day}>Day {day}</span>
          ),
        )}
        {isWeekOver(game) ? (
          <a href="#/frank/week" aria-current={here === 'week' ? 'page' : undefined}>
            Week
          </a>
        ) : (
          <span>Week</span>
        )}
        <a href="#/city">Your city</a>
      </nav>
    </header>
  );
}

/** The map with its corners, and the tray below it. Used by the days and by the contracts. */
export function PlayFrame({ head, face, quote, map, forecast, story, phase, trayLabel, help, children }: {
  head: ReactNode;
  face: ReactNode;
  quote: string;
  map: ReactNode;
  forecast: ReactNode;
  story: Story;
  phase: string;
  trayLabel: string;
  help?: ReactNode;
  children: ReactNode;
}) {
  const tray = useRef<HTMLElement>(null);
  const before = useRef(phase);
  // The buttons of the last phase are gone, so give the keyboard a new place to start from.
  useEffect(() => {
    if (before.current !== phase) tray.current?.focus();
    before.current = phase;
  }, [phase]);

  return (
    <div className="day">
      {head}
      <div className="day-map">
        {map}
        <div className="corner quote-card">
          {face}
          <p>“{quote}”</p>
        </div>
        <div className="corner forecast" data-tour="forecast">{forecast}</div>
        <div className={`corner story ${story.tone}`} role="status">
          <h2>{story.title}</h2>
          <p>{story.text}</p>
        </div>
        {help}
      </div>
      <section className="tray" ref={tray} tabIndex={-1} aria-label={trayLabel}>
        {children}
      </section>
    </div>
  );
}

export function DayFrame({ day, phase, ...frame }: {
  day: Day;
  map: ReactNode;
  forecast: ReactNode;
  story: Story;
  phase: Phase;
  children: ReactNode;
}) {
  return (
    <PlayFrame
      {...frame}
      head={<FrankHead title={`Day ${day}: ${dayInfo[day].title}`} here={day} />}
      face={<img src={frank} alt="Frank" />}
      quote={dayInfo[day].quote}
      phase={phase}
      trayLabel={phase === 'plan' ? 'Your plan' : phase === 'playing' ? 'The day is running' : 'How the day went'}
    />
  );
}

export function Playing({ title = 'The day is running', text, onSkip }: { title?: string; text: string; onSkip: () => void }) {
  return (
    <div className="day-result">
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <div className="row">
        <button type="button" className="button light-blue" onClick={onSkip}>
          Skip to the end
        </button>
      </div>
    </div>
  );
}

export function Money({ lines }: { lines: readonly MoneyLine[] }) {
  if (lines.length === 0) return <p>Your credits did not change.</p>;
  const signed = (amount: number) => (amount > 0 ? `+${amount}` : `−${-amount}`);
  return (
    <dl className="money">
      {lines.map(({ label, amount }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{signed(amount)}</dd>
        </div>
      ))}
      {lines.length > 1 && (
        <div className="sum">
          <dt>Together</dt>
          <dd>{total(lines) === 0 ? '0' : signed(total(lines))}</dd>
        </div>
      )}
    </dl>
  );
}

export function DayResult({ day, onAgain }: { day: Day; onAgain: () => void }) {
  const { plan, closed } = useGame((game) => game.frank);
  const safe = isSafe(plan, day);
  const next = DAYS.find((one) => one > day && !closed.includes(one));
  return (
    <div className="day-result">
      <div>
        <h2>{safe ? `Day ${day} is over` : 'Not like this'}</h2>
        {safe ? (
          <p>
            <b>New word: {dayInfo[day].concept}.</b> {dayInfo[day].learned}
          </p>
        ) : (
          <p>{dayStory(plan, day).title}. Nothing is lost: change your plan and run the same day again.</p>
        )}
      </div>
      {safe && <Money lines={moneyFor(plan, day, 'week')} />}
      <div className="row">
        {safe && (next ? <LinkButton to={`#/frank/${next}`} tone="yellow">Go to day {next}</LinkButton> : <LinkButton to="#/frank/week" tone="yellow">See your week</LinkButton>)}
        <button type="button" className={safe ? 'button light-blue' : 'button yellow'} onClick={onAgain}>
          {safe ? 'I have a better idea' : 'Change the plan'}
        </button>
      </div>
    </div>
  );
}

export function PlanCard({ name, note, hours, on, disabled, onClick }: {
  name: string;
  note?: string;
  hours: number;
  on: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" className="plan-card" aria-pressed={on} disabled={disabled} onClick={onClick}>
      <span>
        <b>{name}</b>
        {note && <small>{note}</small>}
      </span>
      <b className="hours">{hours} h</b>
    </button>
  );
}

/** Hours nobody uses are worth money, so the player can see what a choice really costs. */
export function Hours({ left, all }: { left: number; all: number }) {
  return (
    <span>
      Hours left: <b>{left}</b> of {all}. A free hour earns 100.
    </span>
  );
}
