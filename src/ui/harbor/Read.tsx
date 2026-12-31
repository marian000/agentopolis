import { choose, sendStep } from '../../game/harbor';
import { addedText, chanceText, copiedText, count, danaLine, gapText, kindNames, kindNotes, minutes, missingText, rangeText, verdictNames } from '../../levels/harbor';
import { CLEANING, FACTS, KINDS, reading, refusalOf, type Dot, type Kind } from '../../sim/harbor';
import { optionsOf, Panel, Picks } from '../northline/parts';
import { Axis, Band, Facts, placeOf, type Desk } from './parts';

/** Every dot is one person in one week, from 2 to 18 minutes a reply. */
function Side({ name, dots, value, has }: { name: string; dots: readonly Dot[]; value: number; has: boolean }) {
  const at = (n: number) => `${Math.min(98, Math.max(2, ((n - 2) / 16) * 100))}%`, all = dots.filter((dot) => dot.has === has);
  return (
    <div className="hb-side">
      <span><b>{name}</b> <small>{count(all.reduce((sum, dot) => sum + dot.count, 0))} replies</small></span>
      <div aria-hidden="true">
        {all.map(({ team, seat, week, minutes: n }) => <i key={`${team}${seat}${week}`} className={has ? 'hb-with' : ''} style={{ left: at(n), top: `${12 + ((seat * 5 + team * 3 + week * 4) % 8) * 9}%` }} />)}
        <u style={{ left: at(value) }} />
      </div>
      <b>{minutes(value)}</b>
    </div>
  );
}

function KindPanel({ desk: { shown, draft: { say, keep } }, kind }: { desk: Desk; kind: Kind }) {
  const { result, limits } = shown![kind], { gap } = result, read = reading(limits, gap), name = kindNames[kind];
  return (
    <Panel title={name} big>
      <p className="nl-soft">{kindNotes[kind]}</p>
      <Side name="With it" dots={result.dots} value={result.with} has />
      <Side name="Without it" dots={result.dots} value={result.without} has={false} />
      <Axis label={rangeText(read)}><Band from={read.low} to={read.high} wide /><Band from={gap - limits.doubt} to={gap + limits.doubt} /><i className="hb-gap" style={{ left: `${placeOf(gap)}%` }} /></Axis>
      <ol className="hb-steps">
        <li>{gapText(gap)}</li>
        <li>{chanceText(limits)}</li>
        <li>{addedText(limits)}</li>
        <li>{missingText(limits)}</li>
        <li><b>{rangeText(read)}</b></li>
      </ol>
      <h3>What does this tell?</h3>
      <Picks label={`${name}: what it tells`} options={optionsOf(verdictNames)} is={(id) => id === say[kind]} pick={(id) => choose({ say: { ...say, [kind]: id } })} />
      <h3>And next year?</h3>
      <Picks label={`${name}: next year`} options={[{ id: 'keep', name: 'Keep it for these' }, { id: 'stop', name: 'Stop it for these' }]} is={(id) => keep[kind] !== null && keep[kind] === (id === 'keep')} pick={(id) => choose({ keep: { ...keep, [kind]: id === 'keep' } })} />
    </Panel>
  );
}

export function ReadPage({ desk }: { desk: Desk }) {
  const { firm, work, seen, shown, draft, act } = desk, knows = work.asked.includes('drafts'), step = sendStep(draft, knows), refusal = refusalOf(firm, work, { kind: 'count' });
  const { copied } = shown!.claims.result, { copied: other } = shown!.parts.result;
  return (
    <div className="nl-page hb-desk">
      <div className="nl-stack">
        <Facts desk={desk}>
          {copied !== null && other !== null && <div className="hb-told"><p>{copiedText((copied + other) / 2)}</p></div>}
          {(refusal === null || (refusal === 'time' && seen.asked.drafts === 'yes')) && (
            <>
              <p>Drafts that were passed on can be counted in the replies of these two weeks.</p>
              <button type="button" className="nl-button" disabled={refusal !== null} onClick={() => act({ kind: 'count' })}>Count them, 1 hour</button>
            </>
          )}
        </Facts>
      </div>
      <div className="nl-stack">
        <Panel title="How to read this">
          <p>Every dot is one person in one week. The dark band is what chance can do. The pale band also holds everything else that could be behind the gap.</p>
          {work.asked.length < FACTS.length && <p>What you have not asked about counts with the most that other firms have seen.</p>}
          <p className="hb-key"><i className="hb-gap" /> <span>what you saw</span> <i className="hb-worth" /> <span>half a minute, the price</span></p>
        </Panel>
        {KINDS.map((kind) => <KindPanel key={kind} desk={desk} kind={kind} />)}
        <Panel title="Before you write to Dana">
          {knows && (
            <>
              <h3>The templates from the autumn stay in the firm. What about them?</h3>
              <p>Whoever reads them also corrects them. One letter with the wrong promise costs half an hour, when the customer calls.</p>
              <Picks label="The templates" options={[{ id: 'leave', name: 'Leave them' }, { id: 'clean', name: `Read them all, ${CLEANING} hours` }]} is={(id) => draft.clean !== null && draft.clean === (id === 'clean')} pick={(id) => choose({ clean: id === 'clean' })} />
            </>
          )}
          <div className="nl-quote">{KINDS.map((kind) => { const said = draft.say[kind]; return <p key={kind}>{said ? danaLine[kind][said] : '…'}</p>; })}</div>
          <div className="nl-row">
            <button type="button" className="nl-go" disabled={!step} onClick={() => step && act(step)}>Send it to Dana</button>
            {!step && <p className="nl-soft">Dana needs an answer to every question here, also when you cannot tell.</p>}
          </div>
        </Panel>
      </div>
    </div>
  );
}
