import { useState } from 'react';
import { hoursText, partNames } from '../../levels/rollout';
import { HOURS, PARTS, WEEKS, type Week } from '../../sim/rollout';

/** Thirteen weeks of thirty hours. A week opens its own numbers; what is still open on Friday stands above it, because it takes no hour of that week. */
export function Calendar({ weeks, from = 1 }: { weeks: readonly Week[]; from?: number }) {
  const [open, setOpen] = useState<number | null>(null);
  const shown = weeks.filter((week) => open === null || week.week === open);
  const missing = shown.reduce((sum, { left, unrepaired }) => sum + left + unrepaired, 0);
  const numberOf = (week: number) => (week > WEEKS ? week - WEEKS : week);
  return (
    <div className="rollout-calendar">
      <div className="rollout-weeks" role="group" aria-label="Hours in every week">
        {weeks.map((one) => {
          const late = one.left + one.unrepaired;
          return (
            <button key={one.week} type="button" className={one.week < from ? 'past' : undefined} aria-pressed={open === one.week} aria-label={`Week ${numberOf(one.week)}`} onClick={() => setOpen(open === one.week ? null : one.week)}>
              <em>{late > 0.05 ? `+${late < 9.5 ? Math.round(late * 10) / 10 : Math.round(late)}` : ''}</em>
              <span aria-hidden="true">{PARTS.map((part) => one[part] > 0.01 && <i key={part} className={part} style={{ height: `${(one[part] / HOURS) * 100}%` }} />)}</span>
              <small>{numberOf(one.week)}</small>
            </button>
          );
        })}
      </div>
      <p>{open === null ? 'All 13 weeks. Press one to see only its hours.' : `Only week ${numberOf(open)}. Press it again to see all.`}</p>
      <ul>
        {PARTS.map((part) => (
          <li key={part}><i className={part} aria-hidden="true" /> <span>{partNames[part]}</span> <b>{hoursText(shown.reduce((sum, one) => sum + one[part], 0))}</b></li>
        ))}
        {open !== null && missing > 0.05 && <li className="late"><i aria-hidden="true" /> <span>Still open on Friday</span> <b>{hoursText(missing)}</b></li>}
      </ul>
    </div>
  );
}
