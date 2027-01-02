import { useMemo } from 'react';
import { another } from '../../game/cedar';
import { bestText, blockedText, headText, kindText, knownText, lessonsOf, monicaText, openText, saidNames, sawText, slipNames, stoppedText, unreadText } from '../../levels/cedar';
import { endOf, SLIPS, type Judged, type Slip } from '../../sim/cedar';
import { Panel } from '../northline/parts';
import type { Desk } from './parts';

function Round({ name, all }: { name: string; all: readonly Judged[] }) {
  const blocked = all.filter(({ wrong, said }) => !wrong && said === 'block').length, unsure = all.filter(({ said }) => said === 'unsure'), known = unsure.filter(({ looked }) => looked).length, open = unsure.length - known;
  return (
    <section aria-label={name}>
      <h3>{name}</h3>
      <ul className="hb-lines">
        {all.filter(({ wrong }) => wrong).map((one) => <li key={one.case.id} className={one.said === 'approve' || one.said === null ? 'cb-warn' : ''}><b>{slipNames[one.wrong!]}.</b> <span>{one.said ? saidNames[one.said] : 'It never reached you'}.</span> <span>{sawText(one)}</span></li>)}
      </ul>
      {blocked > 0 && <p>{blockedText(blocked)}</p>}
      {open > 0 && <p>{openText(open)}</p>}
      {known > 0 && <p>{knownText(known)}</p>}
    </section>
  );
}

const Kinds = ({ of }: { of: readonly Slip[] }) => <ul className="hb-lines">{of.map((slip) => <li key={slip}>{slipNames[slip]}</li>)}</ul>;

/** Three results that are never added up, then the letter, then the two mornings. */
export function EndPage({ desk: { firm, work } }: { desk: Desk }) {
  const end = useMemo(() => endOf(firm, work), [firm, work]);
  if (!end) return null;
  const { week, before, over, under, open } = end;
  return (
    <div className="nl-page nl-end">
      <section className="nl-result" aria-label="The result">
        <p className="sm-head">{headText(end)}</p>
        <p><b>Monica Hayes</b>, <span>customers</span></p>
        <p>{monicaText(end)}</p>
      </section>
      <div className="nl-stack">
        <div className="sm-three">
          <section className={`nl-panel ${week.homes ? 'sm-broken' : ''}`} aria-label="Homes switched off by mistake"><h2 className="nl-mid">Homes switched off by mistake</h2><p className="sm-num">{week.homes}</p><p>{bestText(end)}</p></section>
          <section className="nl-panel" aria-label="Customers who waited for nothing"><h2 className="nl-mid">Customers who waited for nothing</h2><p className="sm-num">{week.waited}</p><p>{unreadText(week.unread, firm.late)}</p></section>
          <section className="nl-panel" aria-label="Eric’s minutes"><h2 className="nl-mid">Eric’s minutes</h2><p className="sm-num">{week.minutes}</p><p>He has {firm.minutes}. The old screen took {before.minutes}.</p>{week.need > firm.minutes && <p>All of it would take {week.need}.</p>}</section>
        </div>
        <Panel title="What went out, and why">
          <ul className="hb-lines">{SLIPS.map((slip) => <li key={slip} className={week.cut[slip] ? 'cb-warn' : ''}><b><span>{slipNames[slip]}</span>:</b> <span>{kindText(firm, work.plan!, end, slip)}</span></li>)}</ul>
          <p>{stoppedText(end)}</p>
        </Panel>
        <Panel title="What you told Janet">
          <p>One more known mistake of each kind went through a copy, at the end of a full week.</p>
          {over.length > 0 && <><h3>You promised more than the screen can do for these:</h3><Kinds of={over} /></>}
          {under.length > 0 && <><h3>You said that these can go out. It stops them:</h3><Kinds of={under} /></>}
          {open.length > 0 && <><h3>You said that these depend on Eric’s time. He has it:</h3><Kinds of={open} /></>}
          {!over.length && !under.length && !open.length && <p><b>All five did what you told Janet.</b></p>}
        </Panel>
        <Panel title="Your own two mornings">
          <div className="cb-twins"><Round name="At the old screen" all={end.first} /><Round name="At yours" all={end.second} /></div>
          <p className="nl-soft">Ten proposals say little about a person. They say something about a screen.</p>
        </Panel>
        <Panel title="What would he have to see?" big>{lessonsOf(end).map((text) => <p key={text}>{text}</p>)}</Panel>
        <Panel title="A question from an interview">
          <p className="nl-quote">“A human approves every action. How would you show that this actually reduces harm?”</p>
          <p className="nl-soft">Say it aloud, with Cedar Basin as your example.</p>
        </Panel>
        <section className="nl-panel" aria-label="What next">
          <div className="nl-row">
            <button type="button" className="nl-go" onClick={() => another(false)}>Another Cedar Basin</button>
            <button type="button" className="nl-button" onClick={() => another(true)}>Do this one again</button>
          </div>
          <p className="nl-soft">In another one other things go wrong, and Eric has other minutes and another number of places. All firms, people and numbers are invented. Here Eric always acts on what he can see. Real people also miss things that are in front of them, more so when nearly everything is right.</p>
          <p>A short case comes next, ten minutes long: <a className="nl-button" href="#/fairview">Go to Fairview Title</a></p>
          <p>After this come many firms, and all of them stay with you: <a className="nl-button" href="#/career">On your own</a></p>
        </section>
      </div>
    </div>
  );
}
