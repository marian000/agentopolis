import { useEffect, useRef, useState } from 'react';
import { minutesOf, END, type Doing, type Part, type Trip } from '../../sim/morning';
import { prefersReducedMotion } from '../browser';

/** Minutes of the morning in one second. */
const SPEED = 8;

export const clockText = (time: number) => `${8 + Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`;

/** The time of the morning. `onTime` hears every change, so the screen knows how much was seen. */
export function useMorningClock(start: number, onTime?: (time: number) => void) {
  const [time, setTime] = useState(start);
  const [isPlaying, setPlaying] = useState(false);
  const latest = useRef({ time, onTime });
  latest.current = { time, onTime };

  function goTo(next: number) {
    const now = Math.min(END, Math.max(0, next));
    latest.current.time = now;
    setTime(now);
    latest.current.onTime?.(now);
  }

  useEffect(() => {
    if (!isPlaying) return;
    let before = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      // A tab in the background can skip many seconds. Do not jump ahead.
      goTo(latest.current.time + Math.min((now - before) / 1000, 0.1) * SPEED);
      before = now;
      if (latest.current.time >= END) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying]);

  return {
    time,
    isPlaying,
    /** The player moved the time by hand. */
    move(next: number) {
      setPlaying(false);
      goTo(next);
    },
    toggle() {
      if (isPlaying) return setPlaying(false);
      if (prefersReducedMotion()) return goTo(END);
      if (time >= END) goTo(0);
      setPlaying(true);
    },
  };
}

export type MorningClock = ReturnType<typeof useMorningClock>;

/** `trips`: when something starts, and how long it takes until there is something to see. */
export function Controls({ clock: { time, isPlaying, move, toggle }, trips, next: nextName = 'Jump to the next question' }: { clock: MorningClock; trips: readonly Pick<Trip, 'at' | 'wait'>[]; next?: string }) {
  const next = trips.find(({ at }) => at > time);
  return (
    <div className="morning-controls" data-tour="clock">
      <button type="button" className="button dark" onClick={toggle}>
        {isPlaying ? 'Pause' : time >= END ? 'Watch again' : time > 0 ? 'Go on' : 'Watch from 8:00'}
      </button>
      <label>
        <span>Time</span>
        <input type="range" min={0} max={END} step={0.5} value={time} aria-valuetext={clockText(time)} onChange={(event) => move(Number(event.target.value))} />
        <b>{clockText(time)}</b>
      </label>
      <button type="button" className="button pale" onClick={() => move(next ? next.at + 1.5 + next.wait : END)}>
        {next ? nextName : 'Jump to 10:00'}
      </button>
    </div>
  );
}

/** Two hours as one strip. The rest of the time is the colour below the parts. */
export function Strip({ parts, until, now }: { parts: readonly Part[]; until: number; now?: number }) {
  const share = (minutes: number) => `${(minutes / END) * 100}%`;
  return (
    <div className="strip" aria-hidden="true">
      <span className="rest" style={{ width: share(until) }} />
      {parts.filter(({ from }) => from < until).map(({ from, to, doing }) => (
        <span key={`${from}-${doing}`} className={doing} style={{ left: share(from), width: share(Math.min(to, until) - from) }} />
      ))}
      {now !== undefined && <i style={{ left: share(now) }} />}
    </div>
  );
}

export const StripHours = () => (
  <div className="strip-hours" aria-hidden="true">
    {['8:00', '8:30', '9:00', '9:30', '10:00'].map((hour) => <span key={hour}>{hour}</span>)}
  </div>
);

export function Minutes({ parts, names, until }: { parts: readonly Part[]; names: Readonly<Partial<Record<Doing, string>>>; until: number }) {
  return (
    <dl className="strip-legend">
      {(Object.keys(names) as Doing[]).map((doing) => (
        <div key={doing}>
          <dt className={doing}>{names[doing]}</dt>
          <dd>{minutesOf(parts, doing, until)} min</dd>
        </div>
      ))}
    </dl>
  );
}
