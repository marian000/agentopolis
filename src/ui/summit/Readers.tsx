import { handsText, infoNames, personInfo } from '../../levels/summit';
import { FIELDS, PEOPLE, VISIT } from '../../sim/summit';
import { Panel } from '../northline/parts';
import { Table, type Desk } from './parts';

/** Who opens the five fields, and what their hands do with them. */
export function ReadersPage({ desk: { seen, act } }: { desk: Desk }) {
  const { log } = seen;
  return (
    <div className="nl-page rw-half">
      <Panel title="Who takes something out of it" big>
        <p>The system writes 20 fields for each claim. Fifteen of them make the letter. The history reader copies five more, and the handover note does not say for whom.</p>
        {log ? (
          <>
            <Table label="The access log" head={['Field', 'Opened by', 'From the file']} rows={FIELDS.map((field) => {
              const who = log.find((one) => one.field === field)?.who;
              return [infoNames[field], who ? personInfo[who].name : 'Nobody', who ? <span className="nl-mono" lang="en">{personInfo[who].job}</span> : '—'];
            })} />
            <p className="nl-soft">The log covers three months. It says who opens a field, not what for.</p>
          </>
        ) : (
          <>
            <p>The server keeps an access log. Reading it takes no hours.</p>
            <button type="button" className="nl-go" onClick={() => act({ do: 'log' })}>Open the access log</button>
          </>
        )}
      </Panel>
      {log && (
        <div className="nl-stack">
          {PEOPLE.map((who) => {
            const { name, role, asks } = personInfo[who];
            const saw = seen.visits.find((one) => one.who === who)!.saw;
            const opens = log.some((one) => one.who === who);
            return (
              <Panel key={who} title={name}>
                <p className="nl-soft">{role}</p>
                {!opens ? <p>Opens none of the five fields.</p>
                  : saw ? <ul className="sm-saw" role="status">{saw.map(({ field, hands }) => <li key={field}><b>{infoNames[field]}</b><p>{handsText(field, hands)}</p></li>)}</ul>
                    : <button type="button" className="nl-button" disabled={seen.hours < VISIT} onClick={() => act({ do: 'visit', who })}><span>{asks}</span><small>{VISIT} h</small></button>}
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
