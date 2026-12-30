import { adaptNote, guaranteeText, moneyText, pieceName, scopeOf, stateText, wayText } from '../../levels/career';
import { HELPS, HOURS, MEND, SUPPORT, TEACH, upkeep, type SeenJob, type Way } from '../../sim/career';
import { Panel } from '../northline/parts';
import { monthName, Name, type Desk } from './parts';

/** Everything that was built, and who looks after it. */
export function SystemsPage({ desk }: { desk: Desk }) {
  const { seen, act, hours } = desk;
  const { soon } = seen;
  const helped = ({ firm, saved }: SeenJob) => saved !== null && saved >= firm.loses * HELPS;
  const kept = seen.jobs.filter(({ keep, stands }) => keep === 'support' && stands);
  const broken = seen.jobs.filter((job) => !job.stands && job.scope !== 'flow' && helped(job));
  const free = seen.jobs.filter(({ keep, stands, scope }) => keep !== 'support' && stands && scope !== 'flow');
  const flows = seen.jobs.filter(({ stands, scope }) => stands && scope === 'flow').length;
  const pieces = seen.pieces.filter(({ id }) => kept.some(({ piece }) => piece === id));
  const reads = (ways: readonly Way[], way: Way) => ways.includes(way);
  return (
    <div className="nl-page rw-half">
      <div className="nl-stack">
        {soon && (
          <Panel title="A change is coming" className="ca-notice">
            <p><b lang="en">{soon.software}</b> writes in another way from next month.</p>
            <table className="ca-paper">
              <thead><tr><th>Today</th><th>From next month</th></tr></thead>
              <tbody>{[0, 1].map((i) => <tr key={i}><td>{wayText(soon.from)[i]}</td><td>{wayText(soon.to)[i]}</td></tr>)}</tbody>
            </table>
          </Panel>
        )}
        {broken.length > 0 && (
          <Panel title="Stopped">
            <p>{guaranteeText}</p>
            <ul className="ca-jobs">{broken.map((job) => <li key={job.firm.id}><p><Name firm={job.firm} /> <span>{monthName(job.since)}</span>. <span>{job.stopped !== null ? 'Stopped this month.' : 'Not in use any more.'}</span></p><button type="button" className="nl-button" onClick={() => act({ do: 'mend', firm: job.firm.id })}>Mend it, {MEND} h</button></li>)}</ul>
          </Panel>
        )}
        <Panel title="Programs that you keep running" big>
          {!pieces.length && <p>None. Nobody can call you about anything, and nobody pays you every month.</p>}
          {pieces.map((piece) => {
            const on = kept.filter((job) => job.piece === piece.id);
            const hit = soon ? on.filter(({ firm }) => firm.software === soon.software) : [];
            const fine = !soon || !hit.length || reads(piece.ways, soon.to);
            return (
              <section key={piece.id} className="ca-piece" aria-label={pieceName(piece)}>
                <h3>{pieceName(piece)}</h3>
                <p className="nl-soft">{upkeep(piece.ways)} h a month. It reads:</p>
                <ul className="ca-ways">
                  {piece.ways.map((way) => (
                    <li key={way}>
                      <span>{wayText(way)[0]}. {wayText(way)[1]}.</span>
                      {piece.ways.length > 1 && !on.some(({ firm }) => seen.ways[firm.software] === way) && <button type="button" className="nl-button" onClick={() => act({ do: 'drop', piece: piece.id, way })}>Take it out, nobody on it writes so</button>}
                    </li>
                  ))}
                </ul>
                {!fine && <p className="ca-notice-line">{hit.length === 1 ? 'One firm on it is touched by the change.' : <>{hit.length} firms on it are touched by the change.</>} <button type="button" className="nl-button" onClick={() => act({ do: 'adapt', piece: piece.id })}>Teach it the new way, {hours({ do: 'adapt', piece: piece.id })} h</button></p>}
                <ul className="ca-jobs">
                  {on.map((job) => (
                    <li key={job.firm.id}>
                      <p><Name firm={job.firm} /> <span lang="en">{job.firm.software}</span>. <span>{scopeOf(job.firm.kind, job.scope)[0]}</span></p>
                      <span className="nl-row nl-small">
                        <button type="button" className="nl-button" onClick={() => act({ do: 'hand', firm: job.firm.id })}>Teach somebody there, {TEACH} h</button>
                        <button type="button" className="nl-button" onClick={() => act({ do: 'end', firm: job.firm.id })}>End the contract</button>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </Panel>
      </div>
      <div className="nl-stack">
        <Panel title="Hours that you have promised">
          <p className="nl-huge">{seen.promised} h</p>
          <p>of {HOURS}, every month. {SUPPORT.piece} h for each program, {SUPPORT.way} h for every further way that it reads, and {SUPPORT.hours} h for each firm. They bring {moneyText(kept.length * SUPPORT.fee)} a month.</p>
        </Panel>
        <Panel title="Systems that run without you">
          {!free.length && !flows && <p>None yet.</p>}
          {flows > 0 && <p>{flows === 1 ? 'One firm works in another way now. No program can break there.' : <>{flows} firms work in another way now. No program can break there.</>}</p>}
          <ul className="ca-jobs ca-free">
            {[...free].reverse().map((job) => (
              <li key={job.firm.id}>
                <p><Name firm={job.firm} /> <span lang="en">{job.firm.software}</span>. <span>{stateText(job)}</span></p>
                {(job.keep === 'leave' || job.busy) && <button type="button" className="nl-button" onClick={() => act({ do: 'hand', firm: job.firm.id })}>Teach somebody there, {TEACH} h</button>}
              </li>
            ))}
          </ul>
          <p className="nl-soft">{guaranteeText}</p>
          {soon && pieces.length > 0 && <p className="nl-soft">Teaching a program a new way: {adaptNote}.</p>}
        </Panel>
      </div>
    </div>
  );
}
