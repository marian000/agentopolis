import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { changeOf, endNames, STOPS, stopNames, stopTexts } from '../../levels/part';
import { trace, type Version } from '../../sim/part';
import type { Request } from '../../sim/part-catalog';
import { prefersReducedMotion } from '../browser';

/** Milliseconds for one request, when all of them go through again. */
const PACE = 110;
const ROWS = 3;

/** Twelve requests or more, and one of them open, step by step. With `before` it shows what changed. */
export function Replay({ requests, version, before, isSecond, start, children }: {
  requests: readonly Request[];
  version: Version;
  before?: Version;
  isSecond: boolean;
  /** The request that is open at first. */
  start?: string;
  children?: ReactNode;
}) {
  const [picked, setPicked] = useState(start ?? requests[0]!.id);
  const key = JSON.stringify([version, requests.length, isSecond]);
  const [seen, setSeen] = useState({ key: before ? '' : key, count: before ? 0 : requests.length });
  // Before the first change there is nothing to play.
  const isFirst = !before;
  const now = seen.key === key ? seen.count : 0;
  useEffect(() => {
    if (isFirst || prefersReducedMotion()) return setSeen({ key, count: requests.length });
    if (now >= requests.length) return;
    const timer = setTimeout(() => setSeen({ key, count: now + 1 }), PACE);
    return () => clearTimeout(timer);
  }, [key, now, isFirst, requests.length]);

  const cells = requests.map((request, i) => {
    const old = before ? trace(request, before, isSecond).end : null;
    const isDone = i < now;
    const end = isDone || !old ? trace(request, version, isSecond).end : old;
    return { request, end, change: isDone && old ? changeOf(old, end) : 'same' as const };
  });
  const times = (change: 'better' | 'worse' | 'same') => cells.filter((cell) => cell.change === change).length;
  const open = cells.find(({ request }) => request.id === picked) ?? cells[0]!;
  const texts = stopTexts(open.request, version, isSecond);
  const old = before ? stopTexts(open.request, before, isSecond) : texts;
  const { isOld, check } = trace(open.request, version, isSecond);
  return (
    <>
      {before && (
        <ul className="part-counts" aria-label="What changed" aria-live={now >= requests.length ? 'polite' : 'off'}>
          <li className="better">Better <b>{times('better')}</b></li>
          <li className="worse">Worse <b>{times('worse')}</b></li>
          <li>The same <b>{times('same')}</b></li>
        </ul>
      )}
      <div className="part-cells" role="group" aria-label="The requests" style={{ '--columns': Math.ceil(requests.length / ROWS) } as CSSProperties}>
        {cells.map(({ request: { id, text, busy }, end, change }) => (
          <button key={id} type="button" className={end} aria-pressed={id === open.request.id} onClick={() => setPicked(id)}>
            <span><b lang="en">{id}</b> <span>{text}</span></span>
            <span className="part-end">
              <b>{endNames[end]}</b>
              {change !== 'same' && <i className={change}>{change === 'better' ? 'Better' : 'Worse'}</i>}
            </span>
            {busy && <small title="Nora is repairing">Nora is repairing</small>}
          </button>
        ))}
      </div>
      <div className="part-trace" aria-label="Every step of one request" role="group">
        <div className="row spread">
          <h3><span lang="en">{open.request.id}</span>: <span>{open.request.text}</span></h3>
          {isOld && <span className="part-tag">Goes through the first version</span>}
          <b className={`part-tag ${open.end}`}>{endNames[open.end]}</b>
        </div>
        <ol>
          {STOPS.map((stop) => (
            <li key={stop} className={before && texts[stop] !== old[stop] ? 'changed' : stop === 'check' && check === 'blind' ? 'blind' : undefined}>
              <b>{stopNames[stop]}</b>
              <span>{texts[stop]}</span>
            </li>
          ))}
        </ol>
      </div>
      {children}
    </>
  );
}
