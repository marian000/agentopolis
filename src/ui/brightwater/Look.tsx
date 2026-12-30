import { useState } from 'react';
import { agreementText, besideText, dayText, fateOf, fitNames, goneText, joanSays, messageTexts, paperTexts, payerNames, placeOf, saysText, signedText, testNames, topicNames, whyText, type Seen } from '../../levels/brightwater';
import { AGREEMENT, costs, type Found, type Test } from '../../sim/brightwater';
import { Panel } from '../northline/parts';
import { Ruth, type Desk } from './parts';

type One = Seen['messages'][number];
type Paper = Seen['papers'][number];

function Messages({ desk, id, open }: { desk: Desk; id: string; open: (id: string) => void }) {
  return (
    <Panel title="Twelve messages of last week" className="nl-list">
      <p className="nl-soft">Under each one is what the program would answer now.</p>
      <ul tabIndex={-1}>
        {desk.seen.messages.map((one) => (
          <li key={one.id}>
            <button type="button" aria-pressed={one.id === id} onClick={() => open(one.id)}>
              <b lang="en">{messageTexts[one.id]![0]}</b>
              <span>{topicNames[one.topic]}</span>
              <small><span>{saysText(one.answer)}</span>{one.settled && <strong>Joan has checked it</strong>}</small>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** One paper. Reading it is free, and Joan’s word on it costs an hour. */
function PaperCard({ desk: { work, act }, one, paper, found, shown, show }: { desk: Desk; one: One; paper: Paper; found?: Found; shown: boolean; show: (id: string | null) => void }) {
  const [name, text] = paperTexts[paper.id]!;
  const asked = one.asked.find((ask) => ask.paper === paper.id);
  const first = one.answer.paper === paper.id;
  return (
    <li className={`nl-card nl-paper ${first ? 'nl-done' : ''}`}>
      <div className="nl-title"><h3 lang="en">{paper.id}</h3><p><b>{name}</b></p></div>
      <p className="nl-soft"><span>{placeOf(paper.house, paper.flat)}</span> · <span>In force from {dayText(paper.from)}</span></p>
      <p className="nl-soft"><span>{signedText(paper.signed)}</span> · <span>{goneText(paper.gone)}</span></p>
      {found && Object.keys(found.tests).length > 0 && (
        <ul className="nl-tests" aria-label="What your rule says">
          {(Object.entries(found.tests) as [Test, Found['fits']][]).map(([test, fits]) => <li key={test} className={`nl-${fits}`}>{testNames[test]}: {fitNames[fits]}</li>)}
        </ul>
      )}
      {found && <p><b>{fateOf(found, one.answer, work.plan.rule)}</b></p>}
      {shown && paper.open && (
        <>
          <p className="nl-zone">{paper.id === AGREEMENT ? agreementText(!!paper.open.asOne) : text}</p>
          {asked ? <p><b>Joan</b> <span>{joanSays(asked.holds, paper.id)}</span></p>
            : !one.settled && <button type="button" className="nl-button" onClick={() => act({ do: 'ask', id: one.id, paper: paper.id })}>Ask Joan whether it decides here, {costs.ask} h</button>}
        </>
      )}
      <button type="button" className="nl-button" aria-expanded={shown} onClick={() => { if (shown) show(null); else if (paper.open || act({ do: 'open', id: paper.id })) show(paper.id); }}>{shown ? 'Close it' : 'Read it'}</button>
    </li>
  );
}

export function LookPage({ desk, id, open }: { desk: Desk; id: string; open: (id: string) => void }) {
  const { seen, act } = desk;
  const [paper, setPaper] = useState<string | null>(null);
  const one = seen.messages.find((other) => other.id === id) ?? seen.messages[0]!;
  const { answer, asked, settled } = one;
  // The paper that is quoted stands first, then the others that say who pays.
  const rank = (other: Found) => (other.paper === answer.paper ? 0 : other.speaks ? 1 : 2);
  const found = [...answer.found].sort((a, b) => rank(a) - rank(b)).map(({ paper: other }) => other);
  const decides = asked.find(({ holds }) => holds === 'decides');
  const says = decides?.paper ? seen.papers.find((other) => other.id === decides.paper)!.open?.says[one.topic] ?? null : null;
  const nothing = asked.find((ask) => ask.paper === null);
  const card = (which: string) => <PaperCard key={which} desk={desk} one={one} paper={seen.papers.find((other) => other.id === which)!} found={answer.found.find((other) => other.paper === which)} shown={paper === which} show={setPaper} />;
  return (
    <div className="nl-page nl-requests">
      <Messages desk={desk} id={one.id} open={open} />
      <section className="nl-panel" aria-label="The open message">
        <div className="nl-title">
          <h2 className="nl-big" lang="en">{messageTexts[one.id]![0]}</h2>
          <p><span>{placeOf(one.house, one.flat)}</span> · <span>Damage from {dayText(one.on)}</span></p>
        </div>
        <p className="nl-message">{messageTexts[one.id]![1]}</p>
        <div className="nl-zone">
          <h3>What the program answers now</h3>
          <p><b>{saysText(answer)}</b></p>
          <p>{whyText(answer)}</p>
        </div>
        {decides && (
          <div className="nl-zone">
            <h3>What Joan says</h3>
            <p><b>{decides.paper === null ? 'No paper decides it' : <>{decides.paper} decides it</>}</b>{says && <>. <span>{payerNames[says]}</span></>}</p>
            <p>{besideText(answer, decides.paper, says)}</p>
          </div>
        )}
        <h3>Papers that the program found</h3>
        <ul className="nl-cards nl-papers">{found.map(card)}</ul>
      </section>
      <div className="nl-stack">
        <Ruth desk={desk} page="look" />
        <Panel title="The rest of the folder">
          <p className="nl-soft">The program did not find these for this message. Reading is free.</p>
          {nothing && nothing !== decides && <p><b>Joan</b> <span>{joanSays(nothing.holds, null)}</span></p>}
          {!settled && !nothing && <button type="button" className="nl-button" onClick={() => act({ do: 'ask', id: one.id, paper: null })}>Tell Joan that no paper decides this, {costs.ask} h</button>}
          <ul className="nl-cards nl-papers">{seen.papers.filter((other) => !found.includes(other.id)).map((other) => card(other.id))}</ul>
        </Panel>
      </div>
    </div>
  );
}
