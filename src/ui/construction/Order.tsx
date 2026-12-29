import { choose, order as change } from '../../game/construction';
import { approvalNames, clashNames, depotNames, gapsFor, gapText, letters, madeOf, retryNames, verdictOf, type Made } from '../../levels/construction';
import { programOf } from '../../levels/construction-as-code';
import { APPROVALS, buildHours, CLASHES, costs, DEPOTS, messageOf, pieces, readsChanges, refusalOf, RETRIES, sendsReplies, type Site } from '../../sim/construction';
import { Panel, Picks } from '../northline/parts';
import { Numbers, Ruth, type Desk } from './parts';

const kinds = { tracking: 'Tracking', change: 'Delivery change' } as const;

function Messages({ desk: { save, seen }, id, open }: { desk: Desk; id: string; open: (id: string) => void }) {
  return (
    <Panel title={`${seen.messages.length} kinds of message`} className="nl-list">
      <p className="nl-soft">Each one stands for all others like it.</p>
      <ul tabIndex={-1}>
        {seen.messages.map((one) => (
          <li key={one.id}>
            <button type="button" aria-pressed={one.id === id} onClick={() => open(one.id)}>
              <b lang="en">NL-{one.id}</b>
              <span lang="en">{letters[one.id]!.from.split(', ').at(-1)}</span>
              <small>
                {kinds[one.kind]}
                <strong>{save.draft.order.examples.includes(one.id) ? 'In your order' : one.given ? 'The agent has seen it' : one.known ? 'Checked, kept back' : 'Not checked'}</strong>
              </small>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Result({ made, books }: { made: Made; books: boolean }) {
  if (made.note) return <p>{made.note}</p>;
  if (!made.to) return <p>Sends a reply about <Numbers ids={made.shipments} /></p>;
  return <p><span>{books ? 'Books' : 'Drafts'}</span> <Numbers ids={made.shipments} />: <span>{made.day}</span>, <span lang="en">{made.to}</span></p>;
}

function Letter({ desk: { save, site, seen, act }, id }: { desk: Desk; id: string }) {
  const { from, subject, text, now, want } = letters[id]!;
  const one = messageOf(id)!;
  const paper = seen.messages.find((message) => message.id === id)!;
  const { examples } = save.draft.order;
  const inside = examples.includes(id);
  const made = paper.does && seen.reading ? madeOf(one, paper.does, seen.reading) : null;
  const { split } = seen;
  const mine = split && split !== 'none' && split.id === id ? split : null;
  return (
    <section className="nl-panel" aria-label="The open message">
      <div className="nl-title">
        <h2 className="nl-big" lang="en">NL-{id}</h2>
        <p lang="en">{from}</p>
      </div>
      <p><b>Subject:</b> <span lang="en">{subject}</span></p>
      <p className="nl-message">“{text}”</p>
      {now.day && <p className="nl-soft">On the shipment now: <span>{now.day}</span>, <span lang="en">{now.to}</span></p>}
      <div className="nl-two">
        <div className="nl-zone">
          <h3>What Denise says is right</h3>
          {paper.known ? <p>{want}</p> : (
            <>
              <p>You have a guess. Denise has the answer.</p>
              <button type="button" className="nl-button" onClick={() => act({ do: 'check', id })}>Go through it with Denise, {costs.check} h</button>
              <p className="nl-soft">Messages that Denise still has time for: {seen.asksLeft}</p>
            </>
          )}
        </div>
        <div className="nl-zone">
          <h3>What this version does with it</h3>
          {!made && <p>There is no version yet.</p>}
          {made && <Result made={made} books={site.order!.books} />}
          {made && paper.right !== null && <strong className={paper.right ? 'nl-good' : 'nl-bad'}>{verdictOf(paper.does!, paper.right)}</strong>}
          {made && paper.right === null && <p className="nl-soft">Nobody has said whether that is right.</p>}
          {made && paper.keeps !== null && paper.keeps < 1 && <p className="nl-soft">The model keeps every detail in {Math.round(paper.keeps * 100)} of 100 messages like this.</p>}
        </div>
      </div>
      {mine && seen.reading && (
        <div className="nl-zone">
          <h3>Another program that passes the same examples</h3>
          {/* It hands a message over for the one reason that this message has. */}
          <Result made={madeOf(one, mine.other, { ...seen.reading, number: 'subject', sender: 'named' })} books={site.order!.books} />
          <p className="nl-soft">Your examples do not say which of the two you want.</p>
        </div>
      )}
      {paper.known && (
        <button type="button" className="nl-button" aria-pressed={inside} onClick={() => change({ examples: inside ? examples.filter((other) => other !== id) : [...examples, id] })}>
          {inside ? 'Take it out of the order' : 'Give it to the agent as an example'}
        </button>
      )}
    </section>
  );
}

function Version({ desk: { site, seen, act }, id, open }: { desk: Desk; id: string; open: (id: string) => void }) {
  const { order, cut } = site;
  const { reading, settled, split } = seen;
  if (!order || !reading || !cut) return null;
  const gaps = gapsFor(cut);
  const loose = gaps.filter((gap) => !settled.includes(gap));
  return (
    <Panel title={`Version ${site.versions}: what the agent decided`}>
      {order.examples.length === 1 ? <p>Your one example passes.</p> : <p>All {order.examples.length} examples pass.</p>}
      <ul className="nl-decided">
        {gaps.map((gap) => (
          <li key={gap}>
            <span>{gapText(gap, reading)}</span>
            <strong className={settled.includes(gap) ? 'nl-good' : 'nl-bad'}>{settled.includes(gap) ? 'From your examples' : 'Its own idea'}</strong>
          </li>
        ))}
      </ul>
      {loose.length > 0 && !split && <button type="button" className="nl-button" onClick={() => act({ do: 'split' })}>Look for a message that shows the difference, {costs.split} h</button>}
      {split === 'none' && <p>No message here tells two such programs apart.</p>}
      {split && split !== 'none' && <button type="button" className="nl-button" onClick={() => open(split.id)}>Your order leaves open what happens to <span lang="en">NL-{split.id}</span></button>}
      <details className="nl-terms">
        <summary>The program, shortened</summary>
        <pre className="nl-file" lang="en" tabIndex={0} aria-label="The program of the agent">{programOf(reading, order, messageOf(id)!.kind).join('\n')}</pre>
      </details>
    </Panel>
  );
}

/** Work that is not done yet costs hours, and the button says so. */
function priced<T extends string>(all: readonly T[], names: Readonly<Record<T, readonly [string, string]>>, hours: Readonly<Record<T, number>>, part: string, site: Site) {
  return all.map((id) => {
    const cost = site.parts.includes(`${part}-${id}`) ? 0 : hours[id];
    return { id, name: names[id][0], note: cost ? `${names[id][1]}, ${cost} h` : names[id][1] };
  });
}

function OrderForm({ desk: { save: { draft }, brief, site, act } }: { desk: Desk }) {
  const { order } = draft;
  const cut = site.cut!;
  const refusal = refusalOf(brief, site, { do: 'build', order });
  const same = refusal === 'known';
  return (
    <Panel title="Your order to the agent">
      <h3>Examples with the right answer</h3>
      {order.examples.length ? <p><Numbers ids={order.examples} /></p> : <p className="nl-soft">None yet. Open a message and give it to the agent.</p>}
      {sendsReplies(cut) && (
        <>
          <h3>A reply is sent, and no answer comes</h3>
          <Picks label="A reply is sent, and no answer comes" wide options={priced(RETRIES, retryNames, pieces.retry, 'retry', site)} is={(id) => id === order.reply} pick={(id) => change({ reply: id })} />
        </>
      )}
      {readsChanges(cut) && (
        <>
          <h3>Who writes changes into dispatch</h3>
          <Picks label="Who writes changes into dispatch" wide options={[{ id: 'no', name: 'Denise, from the draft', note: 'As in the contract' }, { id: 'yes', name: 'The program', note: site.parts.includes('books') ? 'What Mark asked for' : `What Mark asked for, ${pieces.books} h` }] as const} is={(id) => (id === 'yes') === order.books} pick={(id) => { change({ books: id === 'yes' }); if (id === 'no') choose({ scope: null }); }} />
          {order.books && (
            <>
              <h3>A change is booked, and no answer comes</h3>
              <Picks label="A change is booked, and no answer comes" wide options={priced(RETRIES, retryNames, pieces.retry, 'retry', site)} is={(id) => id === order.booking} pick={(id) => change({ booking: id })} />
            </>
          )}
          <h3>Somebody changed the shipment meanwhile</h3>
          <Picks label="Somebody changed the shipment meanwhile" wide options={priced(CLASHES, clashNames, pieces.clash, 'clash', site)} is={(id) => id === order.clash} pick={(id) => change({ clash: id })} />
          {order.books && (
            <>
              <h3>Who tells the depot</h3>
              <Picks label="Who tells the depot" wide options={priced(DEPOTS, depotNames, pieces.depot, 'depot', site)} is={(id) => id === order.depot} pick={(id) => change({ depot: id })} />
              <h3>What Denise compares first</h3>
              <Picks label="What Denise compares first" wide options={priced(APPROVALS, approvalNames, pieces.approval, 'approval', site)} is={(id) => id === order.approval} pick={(id) => change({ approval: id })} />
            </>
          )}
        </>
      )}
      <div className="nl-send">
        {same ? <p className="nl-soft">The agent has built exactly this order.</p> : (
          <button type="button" className="nl-go" onClick={() => act({ do: 'build', order })}>{site.order ? <>Send the new order, {buildHours(site, order)} h</> : <>Send the order, {buildHours(site, order)} h</>}</button>
        )}
        {site.order && !same && <p className="nl-soft">A new version needs new proof: what you showed about the last one no longer counts.</p>}
      </div>
    </Panel>
  );
}

export function OrderPage({ desk, id, open }: { desk: Desk; id: string; open: (id: string) => void }) {
  const now = desk.seen.messages.some((one) => one.id === id) ? id : desk.seen.messages[0]!.id;
  return (
    <div className="nl-page nl-requests">
      <Messages desk={desk} id={now} open={open} />
      <div className="nl-stack">
        <Letter desk={desk} id={now} />
        <Version desk={desk} id={now} open={open} />
      </div>
      <div className="nl-stack">
        <Ruth desk={desk} />
        <OrderForm desk={desk} />
      </div>
    </div>
  );
}
