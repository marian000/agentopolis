import { Fragment } from 'react';
import { beginningsText, chainsOf, checkNames, sourceOf } from '../../levels/keystone';

/** Every green check, followed back to whoever wrote it first. Checks with one beginning end in one box. */
export function Trail({ firm, payment }: { firm: number; payment: Parameters<typeof chainsOf>[1] }) {
  const chains = chainsOf(firm, payment);
  const boxes: { source: (typeof chains)[number]['source']; at: number; rows: number }[] = [];
  chains.forEach(({ source }, i) => {
    const last = boxes.at(-1);
    if (last?.source === source) last.rows += 1;
    else boxes.push({ source, at: i, rows: 1 });
  });
  return (
    <>
      <div className="kw-trail" key={payment.id}>
        {boxes.map(({ source, at, rows }) => {
          const { name, says, by } = sourceOf(firm, source, payment);
          return (
            <Fragment key={at}>
              {chains.slice(at, at + rows).map(({ check, steps }, i) => (
                <div key={check} className="kw-line" style={{ gridRow: at + i + 1 }}>
                  <p className="kw-check"><b>{checkNames[check]}</b></p>
                  <ol className="kw-steps">{steps.map(([who, what]) => <li key={who}><b>{who}</b><span>{what}</span></li>)}</ol>
                </div>
              ))}
              <div className="kw-source" style={{ gridRow: `${at + 1} / span ${rows}` }}>
                <small>It begins here</small>
                <b>{name}</b>
                {says.map((text) => <span key={text}>{text}</span>)}
                <em>Written by {by}</em>
              </div>
            </Fragment>
          );
        })}
      </div>
      <p className="nl-message" role="status">{beginningsText(chains)}</p>
    </>
  );
}
