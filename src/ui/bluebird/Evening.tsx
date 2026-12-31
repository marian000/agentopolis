import { useState } from 'react';
import { actNames, bedNames, clock, closeText, dollars, eveningText, factInfo, fateNames, guessesFor, mindText, nameOf, priceTexts, promiseLong, promiseShort, roomText, seatText, travelerTexts, undoneText } from '../../levels/bluebird';
import { FACTS, LOOK, PAPER, START, stateAt, type Fate, type PromiseId, type Promises, type State, type Trouble } from '../../sim/bluebird';
import { Panel, Picks } from '../northline/parts';
import { Travelers, type Desk } from './parts';

const troubleNames: Readonly<Record<Trouble, string>> = { none: 'nothing', room: 'the hotel says no', seat: 'the airline says no' };
const troubles = (Object.keys(troubleNames) as Trouble[]).map((id) => ({ id, name: troubleNames[id] }));
const beds = ([0, 1, 2] as const).map((id) => ({ id, name: bedNames[id] }));

function PromisePanel({ desk: { seen, act } }: { desk: Desk }) {
  const { promises, contract } = seen;
  const hold = (change: Partial<Promises>) => act({ do: 'hold', promises: { ...promises, ...change } });
  const toggle = (id: Exclude<PromiseId, 'bed'>) => (
    <button type="button" className="bb-promise" aria-pressed={promises[id]} disabled={contract === id} onClick={() => hold({ [id]: !promises[id] })}>
      <b>{promiseLong[id]}</b>
      {contract === id && <small>In the contract, always on</small>}
    </button>
  );
  return (
    <Panel title="What must hold at every minute" className="bb-hold">
      {toggle('seat')}
      <div className="bb-bed">
        <h3>{promiseLong.bed}</h3>
        {contract === 'bed'
          ? <p className="nl-soft">In the contract, always on: only one within reach counts.</p>
          : <Picks label={promiseLong.bed} small options={beds} is={(id) => id === promises.bed} pick={(id) => id !== promises.bed && hold({ bed: id })} />}
      </div>
      {toggle('told')}
      {toggle('yes')}
      <p className="nl-soft">The agent proposes a step. A small ordinary program compares it with these, and lets it pass or not.</p>
    </Panel>
  );
}

function FactPanel({ desk: { seen, act } }: { desk: Desk }) {
  return (
    <Panel title="What the agent takes for true">
      <ul className="bb-facts">
        {FACTS.map((fact) => {
          const known = seen.looked.includes(fact);
          const { asks, paper, real } = factInfo[fact];
          return (
            <li key={fact}>
              <h3>{asks}</h3>
              <p>{known ? real(seen.facts[fact]) : paper}</p>
              {known
                ? <small>{seen.facts[fact] === PAPER[fact] ? 'You looked it up. The paper is right.' : 'You looked it up. The paper is wrong.'}</small>
                : <button type="button" className="nl-button" disabled={seen.hours < LOOK} onClick={() => act({ do: 'look', fact })}>Look it up, {LOOK} hour</button>}
            </li>
          );
        })}
      </ul>
      {seen.hours < LOOK && <p className="nl-soft">Your hours are used up.</p>}
    </Panel>
  );
}

interface Stretch { readonly from: number; readonly to: number; readonly name: string; readonly look: string }
const seatOf = (s: State) => (s.oldSeat && s.newSeat !== 'none' ? ['both seats', 'bb-both'] : s.newSeat !== 'none' ? ['new seat', 'bb-new'] : s.oldSeat ? ['old seat', 'bb-old'] : ['no seat', 'bb-none']) as [string, string];
const roomOf = (s: State) => (s.oldRoom && s.newRoom ? ['both rooms', 'bb-both'] : s.newRoom ? ['new room', 'bb-new'] : s.oldRoom ? ['old room', 'bb-old'] : ['no room', 'bb-none']) as [string, string];
const mindOf = (s: State) => (s.told ? ['new plan', 'bb-new'] : ['old plan', 'bb-old']) as [string, string];
const fateLook: Readonly<Record<Fate, string>> = { moved: 'bb-fine', before: 'bb-fine', canceled: 'bb-lost', worse: 'bb-bad', unwanted: 'bb-bad', declined: 'bb-fine' };

/** One traveler, minute by minute. What a stop does shows only after the player has said it. */
function Timeline({ desk: { seen, id, trouble, wrong, act } }: { desk: Desk }) {
  const trip = seen.trips[id]!;
  const traveler = seen.travelers[id]!;
  const who = nameOf(id);
  const { moves, close, undone, wanted } = trip;
  const length = moves.at(-1)?.to ?? 0;
  const span = Math.max(30, Math.ceil((length + 4) / 15) * 15);
  const [t, setT] = useState(0);
  const [guess, setGuess] = useState<Fate | null>(null);
  const minute = Math.min(t, length);
  const now = stateAt(trip, minute);
  const next = moves.find(({ to }) => minute < to);
  // Between two ends of a step nothing is booked, so a stop anywhere there leaves the same.
  const edges = [0, ...moves.map(({ to }) => to)];
  const stageOf = (at: number) => edges.filter((edge) => edge <= at).length - 1;
  const pulls = seen.pulls.filter((one) => one.now && one.traveler === id && one.trouble === trouble);
  const pulled = pulls.find((one) => stageOf(one.minute) === stageOf(minute));
  const left = (at: number) => `${(100 * at) / span}%`;
  const laneOf = (pick: (s: State) => [string, string]): readonly Stretch[] => {
    const all: Stretch[] = [];
    edges.forEach((from, i) => {
      const to = edges[i + 1] ?? span;
      const [name, look] = pick(i ? (to === span ? trip.state : moves[i - 1]!.state) : START);
      const last = all.at(-1);
      if (last?.name === name) all[all.length - 1] = { ...last, to }; else all.push({ from, to, name, look });
    });
    return all;
  };
  const lane = (title: string, parts: readonly Stretch[]) => (
    <div className="bb-lane">
      <span>{title}</span>
      <div>{parts.map(({ from, to, name, look }) => <i key={from} className={look} style={{ left: left(from), width: left(to - from) }}>{(to - from) / span > 0.16 && <em>{name}</em>}</i>)}</div>
    </div>
  );
  return (
    <Panel title={`How the agent wants to move ${who}`} big>
      <ul className="bb-news">{travelerTexts(traveler).map((text) => <li key={text}>{text}</li>)}</ul>
      {close === 'never' ? (
        <div className="bb-now">
          <h3>“I cannot do this.”</h3>
          <p>The agent looked for a way through everything that must hold, with what it takes for true. There is none that begins before {who} is on the way to the airport and is complete in time. It has booked nothing and canceled nothing.</p>
        </div>
      ) : (
        <>
          <h3>What goes wrong in this rehearsal</h3>
          <Picks label="What goes wrong in this rehearsal" small options={troubles} is={(one) => one === trouble} pick={(one) => { wrong(one); setGuess(null); }} />
          <div className="bb-time">
            <div className="bb-lane bb-steps">
              <span>Steps</span>
              <div>{moves.map(({ from, to, refused }, i) => <i key={from} className={refused ? 'bb-no' : next === moves[i] ? 'bb-doing' : ''} style={{ left: left(from), width: left(to - from) }}><em>{refused ? '✕' : i + 1}</em></i>)}</div>
            </div>
            {lane('Seat', laneOf(seatOf))}
            {lane('Room', laneOf(roomOf))}
            {lane('In mind', laneOf(mindOf))}
            <div className="bb-lane bb-tried">
              <span>Your stops</span>
              <div>{pulls.map((one) => { const stage = stageOf(one.minute); const from = edges[stage]!; return <i key={one.minute} className={fateLook[one.fate]} style={{ left: left(from), width: left((edges[stage + 1] ?? span) - from) }} />; })}</div>
            </div>
            <div className="bb-lane bb-pull">
              <label htmlFor="bb-plug">Stop it at</label>
              <div>
                <input id="bb-plug" type="range" min={0} max={span} value={minute} aria-valuetext={clock(minute)} onChange={(event) => { setT(Number(event.target.value)); setGuess(null); }} />
                <p aria-hidden="true"><span>{clock(0)}</span><span>{clock(span)}</span></p>
              </div>
            </div>
          </div>
          <div className={`bb-now ${pulled ? fateLook[pulled.fate] : ''}`}>
            <h3>{minute >= length ? `After ${clock(length)}, when it does nothing more` : `At ${clock(minute)}`}</h3>
            <dl>
              <div><dt>It is doing</dt><dd>{next ? actNames[next.act] : 'Nothing more'}</dd></div>
              <div><dt>Booked</dt><dd>{seatText(now)}. <span>{roomText(now)}.</span></dd></div>
              <div><dt>{who} has in mind</dt><dd>{mindText(now)}.</dd></div>
            </dl>
            <div role="status">
              {pulled && <p className="bb-says"><b>{eveningText(traveler, pulled.state)}</b></p>}
              {pulled && <p>You said: <b>{fateNames[pulled.guess]}</b>. {pulled.guess === pulled.fate ? 'That is right.' : <span>But it is: <b>{fateNames[pulled.fate]}</b>.</span>}</p>}
            </div>
            {!pulled && (
              <>
                <h3>Say first: if it stops here, what about {who}?</h3>
                <div className="bb-guess">
                  <Picks label="What becomes of the traveler" small options={guessesFor(traveler).map((one) => ({ id: one, name: fateNames[one] }))} is={(one) => one === guess} pick={setGuess} />
                  <button type="button" className="nl-go" disabled={!guess} onClick={() => guess && act({ do: 'pull', pull: { traveler: id, trouble, minute, guess } })}>Pull the plug</button>
                </div>
              </>
            )}
          </div>
          <ol className="bb-log">
            {moves.map(({ act: doing, from, to, state, refused }, i) => {
              const paid = state.paid - (moves[i - 1]?.state.paid ?? 0);
              const stop = wanted[i];
              const old = wanted[i - 1];
              return (
                <li key={from}>
                  <b>{clock(from)}–{clock(to)}</b>
                  <div>
                    <p>{i + 1}. <span>{actNames[doing]}</span>{refused ? <em> They say no.</em> : paid !== 0 && <span> {paid < 0 ? `${dollars(-paid)} back` : dollars(paid)}</span>}</p>
                    {stop && (stop.act !== old?.act || stop.by !== old.by) && <small>First it proposed: <span>{actNames[stop.act]}</span>. Stopped by: <span>{promiseShort[stop.by]}</span>.</small>}
                  </div>
                </li>
              );
            })}
          </ol>
          <p>{closeText(close)} {undone.length > 0 && undoneText(undone)}</p>
          <details className="nl-terms"><summary>Prices and rules of this airline and hotel</summary><ul className="bb-news">{priceTexts(seen).map((text) => <li key={text}>{text}</li>)}</ul></details>
          <p className="nl-soft">It takes the cheapest way that it sees, then the fastest, and it likes to write early.</p>
        </>
      )}
    </Panel>
  );
}

export function EveningPage({ desk }: { desk: Desk }) {
  return (
    <div className="nl-page bb-desk">
      <Travelers desk={desk} />
      <PromisePanel desk={desk} />
      <div className="bb-line"><Timeline key={desk.id} desk={desk} /></div>
      <FactPanel desk={desk} />
      <div className="bb-on nl-row"><button type="button" className="nl-go" onClick={() => desk.go('month')}>On to the month</button></div>
    </div>
  );
}
