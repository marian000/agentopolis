import { useState } from 'react';
import type { PileView } from '../../game/rollout';
import { decideRollout } from '../../game/store';
import { helpText, moreText, shopNames, startText, storeText, whyText, writesText } from '../../levels/rollout';
import type { Kind, Result } from '../../sim/rollout';
import { Slip } from '../twice/Slip';
import { Sentences } from './Sentences';

/** The shops in up to three piles, and one open slip. A pile gets its colour only after its slip was read. */
export function Piles({ piles, setting, result, onTake }: { piles: readonly PileView[]; setting: boolean; result: Result; onTake: (kind: Kind) => void }) {
  const [open, setOpen] = useState<Kind | null>(() => piles.find(({ opened }) => opened)?.kind ?? null);
  const shown = piles.find(({ kind, opened }) => kind === open && opened);
  const look = (kind: Kind) => {
    decideRollout({ do: 'open', kind });
    setOpen(kind);
  };
  return (
    <>
      <div className="rollout-piles" data-tour="piles">
        {piles.map(({ kind, wave, count, opened, taken, verdict, rows }) => {
          const { shop } = shopNames[wave][kind];
          const { line, now } = rows[0]!;
          return (
            <article key={kind} className={`card ${opened ? verdict : ''} ${open === kind ? 'open' : ''}`}>
              <h3>{shop}</h3>
              <p>{moreText(count)}</p>
              <div className="rollout-windows" aria-hidden="true">{Array.from({ length: count }, (_, i) => <i key={i} />)}</div>
              <p className="rollout-first"><span>{line.what}</span> <span>The reader writes: <b>{writesText(now)}</b></span> <span>In the store: <b>{storeText(line, kind === 'wrong' ? 'boxes' : 'pieces')}</b></span></p>
              <div className="row">
                <button type="button" className="button pale" aria-expanded={open === kind && opened} onClick={() => look(kind)}>Open a slip</button>
                {taken && <b>✓ Accepted</b>}
              </div>
            </article>
          );
        })}
      </div>
      {shown && (
        <section className="card rollout-slip" aria-label="The open slip">
          <div className="rollout-accept">
            <h3>A slip from {shopNames[shown.wave][shown.kind].shop}</h3>
            <small>{startText(shown.kind, setting)}</small>
            <button type="button" className="button pale" aria-pressed={shown.taken} onClick={() => onTake(shown.kind)}>{shown.taken ? '✓ You accept them' : shown.count === 1 ? 'Accept 1 shop' : `Accept ${shown.count} shops`}</button>
          </div>
          <table>
            <thead><tr><th>Boxes on the slip</th><th>The reader writes</th><th>In the store</th></tr></thead>
            <tbody>
              {shown.rows.map(({ line, first, now }) => {
                const should = shown.shop.counts === 'boxes' ? line.pieces : line.pieces * line.holds;
                return (
                  <tr key={line.what}>
                    <td><Slip line={line} /></td>
                    <td className={now === null ? 'asks' : now === should ? 'right' : 'wrong'}>{first !== now && <s>{writesText(first)}</s>} <b>{writesText(now)}</b></td>
                    <td>{storeText(line, shown.shop.counts)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!shown.help ? <p>{whyText(shown)}</p> : <p className="rollout-help" role="status"><Sentences list={helpText(shown.help, shown.help === 'hand' ? undefined : result.readyIn[shown.help])} /></p>}
        </section>
      )}
    </>
  );
}
