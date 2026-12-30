import { Fragment, type ReactNode } from 'react';
import type { Draft, Save } from '../../game/summit';
import { callText, customerOf, cutText, infoNames, INFOS, isField, paperNames, partInfo, personInfo, saidText, touchText, type Info, type Opened, type Page, type Seen, type Tile } from '../../levels/summit';
import type { Client, Outcome, Step, Stop, Version, Work } from '../../sim/summit';
import { Picks } from '../northline/parts';

/** What every page of Summit gets: the save, what follows from it, what may be shown, and the ways to act. */
export interface Desk {
  readonly save: Save;
  readonly client: Client;
  readonly work: Work;
  readonly seen: Seen;
  readonly draft: Draft;
  readonly act: (step: Step) => boolean;
  readonly go: (page: Page) => void;
  /** The claim, the thing and the part that the player follows. */
  readonly id: number;
  readonly show: (id: number) => void;
  readonly info: Info;
  readonly follow: (info: Info) => void;
  readonly tile: Tile | null;
  readonly press: (tile: Tile) => void;
}

/** Parts that work at the same time stand in one column. */
function columnsOf({ stops, blank }: Outcome, { keep }: Version): readonly (readonly Tile[])[] {
  const all: Tile[][] = [];
  for (const { part, beside } of stops) if (beside) all.at(-1)!.push(part); else all.push([part]);
  // The history reader has written the fields already, so nothing is looked up.
  const reads = stops.some(({ part }) => part === 'history');
  return keep.length && !reads && blank.length < 5 ? [...all, ['lookup']] : all;
}

/** Who takes something out of the system. Before the log nobody knows it, and the log does not say why. */
function Outside({ seen, info, gone }: { seen: Seen; info: Info; gone: boolean }) {
  if (!isField(info)) return <p className="nl-soft">It goes into the letter to the customer, and onto Doug’s desk.</p>;
  if (!seen.log) return <p className="nl-soft">Does anybody outside read this field? Nobody here can tell you.</p>;
  const reader = seen.log.find(({ field }) => field === info)?.who;
  if (!reader) return <p className="nl-soft">The access log knows no reader outside for this field.</p>;
  const saw = seen.visits.find(({ who }) => who === reader)!.saw?.find(({ field }) => field === info);
  return (
    <div className="sm-out">
      <div className={`sm-tile ${gone ? 'sm-gone' : 'sm-on'}`}>
        <b>{personInfo[reader].name}</b>
        <small>{personInfo[reader].role}</small>
        <em>{!saw ? (gone ? 'Opens it and finds it empty' : 'Opens it. What for?') : saw.hands === 'passes' ? 'Opens it and does nothing with it' : gone ? 'Works with it, and it is empty' : 'Works with it'}</em>
      </div>
    </div>
  );
}

function Told({ part, stop, opened, outcome, amount }: { part: Tile; stop: Stop | undefined; opened: Opened; outcome: Outcome; amount: number }) {
  return (
    <section className="nl-zone sm-told" aria-label={partInfo[part][0]} role="status">
      <h3>{partInfo[part][0]}</h3>
      {stop && (
        <>
          <p className="nl-soft">It got</p>
          <ul className="sm-papers">{stop.got.map((paper) => <li key={paper}>{paperNames[paper]}</li>)}</ul>
          {stop.cut && <p><strong className="nl-bad">{cutText(opened.pages)}</strong></p>}
        </>
      )}
      <p className="nl-soft">It said</p>
      <p>{saidText(part, opened, outcome, amount)}</p>
      <p className="nl-soft">{stop && stop.cost > 0 ? `${stop.seconds} s, ${callText(stop.cost)}` : 'No model, no wait'}</p>
    </section>
  );
}

/** One claim on its way through a version. What the player follows lights up in every part that touches it. */
export function Flow({ desk, now }: { desk: Desk; now: boolean }) {
  const { client, seen, id, info, follow, tile, press } = desk;
  const opened = seen.claims[id]!.open;
  if (!opened) return null;
  const outcome = now ? opened.now : opened.before;
  const version: Version = now ? seen.version : { how: 'turn', route: false, check: 'reviewer', keep: [] };
  const columns = columnsOf(outcome, version);
  const folder = outcome.stops.some(({ part, got }) => part === 'reviewer' && got.includes('folder'));
  const gone = isField(info) && outcome.blank.includes(info);
  const shown = tile && columns.some((column) => column.includes(tile)) ? tile : null;
  return (
    <>
      <Picks label="Follow one thing" small options={INFOS.map((one) => ({ id: one, name: infoNames[one] }))} is={(one) => one === info} pick={follow} />
      <div className="sm-flow" key={`${id} ${info} ${now}`}>
        {columns.map((column, i) => (
          <Fragment key={column.join()}>
            {i > 0 && <span className="sm-arrow" aria-hidden="true" />}
            <div className="sm-col">
              {column.map((part) => {
                const does = touchText(part, info, folder, version.keep);
                return (
                  <button key={part} type="button" className={`sm-tile ${does ? 'sm-on' : ''}`} style={{ animationDelay: `${i * 90}ms` }} aria-pressed={part === shown} onClick={() => press(part)}>
                    <b>{partInfo[part][0]}</b>
                    <small>{partInfo[part][1]}</small>
                    {does && <em>{does}</em>}
                  </button>
                );
              })}
            </div>
          </Fragment>
        ))}
      </div>
      {shown ? <Told part={shown} stop={outcome.stops.find(({ part }) => part === shown)} opened={opened} outcome={outcome} amount={customerOf(client.run, id).amount} /> : <p className="nl-soft">Press a part to read what it got and what it said.</p>}
      {gone && <p><strong className="nl-bad">Nobody writes this field on this claim any more.</strong></p>}
      <h3>Outside the system</h3>
      <Outside seen={seen} info={info} gone={gone} />
    </>
  );
}

export function Table({ label, head, rows }: { label: string; head: readonly string[]; rows: readonly (readonly [name: string, ...cells: ReactNode[]])[] }) {
  return (
    <div className="nl-sides rw-table" tabIndex={0} role="region" aria-label={label}>
      <table>
        <thead><tr>{head.map((one) => <th key={one} scope="col">{one}</th>)}</tr></thead>
        <tbody>{rows.map(([name, ...cells]) => <tr key={name}><th scope="row">{name}</th>{cells.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
