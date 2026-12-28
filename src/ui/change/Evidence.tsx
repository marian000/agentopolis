import { Fragment, useEffect, useRef, useState } from 'react';
import { noReplay, rowsOf, testedIn } from '../../game/change';
import { decideChange } from '../../game/store';
import {
  boxText, byLuck, fitText, fitTitle, guestName, mailText, noReplayText, numbers, onlyNewer, onlyOlder, rowText, slipText, testName,
} from '../../levels/change';
import { boxCounts, eveningOf, FIRST_TRY, fitsOf, replayed, type Checked, type Handled, type Release, type Split } from '../../sim/change';

/** Where the player looks for evidence: old messages through the release, or Nora's requests with both models. */
export function Evidence({ checked, release }: { checked: Checked; release: Release }) {
  const [tab, setTab] = useState<'mail' | 'model'>('mail');
  return (
    <section className="card change-evidence" aria-label="Your checks" data-tour="evidence">
      <div className="chips" role="group" aria-label="Where to look">
        <button type="button" aria-pressed={tab === 'mail'} onClick={() => setTab('mail')}>Old messages</button>
        <button type="button" aria-pressed={tab === 'model'} onClick={() => setTab('model')}>Nora’s 100 requests</button>
      </div>
      {tab === 'mail' ? <OldMessages checked={checked} release={release} /> : <Models checked={checked} />}
    </section>
  );
}

function OldMessages({ checked, release }: { checked: Checked; release: Release }) {
  const { run, replays, tests, left } = checked;
  const [shown, setShown] = useState(replays.length - 1);
  const evening = eveningOf(run);
  const box = boxCounts(evening, tests);
  const why = noReplay(checked, release);
  const replay = replays[shown];
  return (
    <>
      {!replay && <p><b>A replay</b> sends old messages through tonight’s release, in a copy of the hotel. It can only show what is in the box:</p>}
      <ul className="change-box">
        {(['question', 'double', 'move'] as const).map((kind) => (
          <li key={kind} className={box[kind] ? undefined : 'empty'}>
            <span>{boxText(kind, box[kind])}</span>
            {kind !== 'question' && box[kind] === 0 && (
              <button type="button" disabled={left < 1} aria-label={testName[kind]} onClick={() => decideChange({ do: 'test', kind })}>Add a test, 30 min</button>
            )}
          </li>
        ))}
      </ul>
      <div className="chips">
        <button
          type="button" className="change-replay" disabled={why !== null}
          onClick={() => {
            decideChange({ do: 'replay', release });
            setShown(replays.length);
          }}
        >
          {why ? noReplayText[why] : 'Replay tonight’s release, 30 min'}
        </button>
        {replays.length > 1 && replays.map((one, i) => (
          <button key={i} type="button" aria-pressed={i === shown} onClick={() => setShown(i)}>Replay with {numbers(testedIn(run, one.release))}</button>
        ))}
      </div>
      {replay ? <Replayed key={shown} checked={checked} release={release} index={shown} />
        : <p className="change-nothing">Add changes on the left, then replay them together. You will see what happens to each kind of message. Trying cannot hurt a guest.</p>}
    </>
  );
}

function Replayed({ checked, release, index }: { checked: Checked; release: Release; index: number }) {
  const [open, setOpen] = useState<number | null>(null);
  const replay = checked.replays[index]!;
  const { handled, slips } = replayed(eveningOf(checked.run), replay);
  const fits = fitsOf(checked, replay, release);
  const rows = rowsOf(handled);
  return (
    <>
      <p role="status" className={`change-fits ${fits}`}>
        <b>Tried with {numbers(testedIn(checked.run, replay.release))}.</b> <b>{fitTitle[fits]}</b> <span>{fitText[fits]}</span>
      </p>
      <div className="change-rows" role="group" aria-label="What happened to each message">
        <div aria-hidden="true"><span>Message</span><span>The reply</span><span>Who read it</span><span>Booking book</span></div>
        {rows.map((row, i) => {
          const { name, reply, who, book, isTouched } = rowText(row);
          return (
            <Fragment key={i}>
              <button type="button" className={isTouched ? 'touched' : undefined} aria-pressed={open === i} onClick={() => setOpen(open === i ? null : i)}>
                <span>{name}</span><span>{reply}</span><span>{who}</span><span>{book}</span>
              </button>
              {open === i && <Mail one={row.all[0]!} />}
            </Fragment>
          );
        })}
        {slips !== undefined && <div className="touched"><span>Nora’s old slip</span><span>{slipText(slips)}</span></div>}
      </div>
    </>
  );
}

function Mail({ one }: { one: Handled }) {
  const { mail, reply, note, who, book } = mailText(one);
  const box = useRef<HTMLDListElement>(null);
  // The last messages open below the edge of the panel.
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest' });
  }, []);
  return (
    <dl ref={box} className="change-mail">
      <div><dt>{guestName(one.guest)}</dt><dd>{mail.map((text) => <span key={text}>{text} </span>)}</dd></div>
      <div><dt>The assistant</dt><dd><span>{reply}</span> {note && <span>{note}</span>}</dd></div>
      <div><dt>Who read it</dt><dd>{who}</dd></div>
      {book && <div><dt>Booking book</dt><dd><b>{book}</b></dd></div>}
    </dl>
  );
}

function Hundred({ name, split }: { name: string; split: Split }) {
  const { both, none } = FIRST_TRY;
  const squares = [...Array<string>(both).fill('both'), ...Array<string>(none).fill('none'), ...Array<string>(split.newer).fill('newer'), ...Array<string>(split.older).fill('older')];
  return (
    <div className="change-hundred">
      <div aria-hidden="true">{squares.map((kind, i) => <i key={i} className={kind} />)}</div>
      <div>
        <b>{name}</b>
        <p>New model {both + split.newer} right, old model {both + split.older}</p>
        <p><i className="newer" aria-hidden="true" /> <span>only the new one right: <b>{split.newer}</b></span></p>
        <p><i className="older" aria-hidden="true" /> <span>only the old one right: <b>{split.older}</b></span></p>
      </div>
    </div>
  );
}

function Models({ checked }: { checked: Checked }) {
  const { retry } = eveningOf(checked.run);
  const { both, none, newer, older } = FIRST_TRY;
  const differ = newer + older;
  return (
    <>
      <p>One square is one request. On {both + none} of them both models did the same: {both} right, {none} wrong.</p>
      <Hundred name="The agent’s 100 old requests" split={FIRST_TRY} />
      {checked.retried && <Hundred name="Your 100 other requests" split={retry} />}
      <div className="change-coin">
        {checked.retried
          ? <><p><b>They differed {2 * differ} times, and the new one won {newer + retry.newer}.</b></p><p>If neither were better, you would expect about {differ}.</p></>
          : <><p><b>They differed {differ} times, and the new one won {newer}.</b></p><p>If neither were better, a split as uneven as this would still come up in {byLuck} of 100 tries.</p></>}
      </div>
      {!checked.retried && (
        <div className="chips"><button type="button" className="change-replay" disabled={checked.left < 1} onClick={() => decideChange({ do: 'retry' })}>{checked.left < 1 ? 'No time left for more requests' : 'Try 100 other requests, 30 min'}</button></div>
      )}
      <details>
        <summary>The {differ} requests that made the difference</summary>
        <div className="change-differ">
          <div><b>Only the new one was right</b><ul>{onlyNewer.map((text) => <li key={text}>{text}</li>)}</ul></div>
          <div><b>Only the old one was right</b><ul>{onlyOlder.map((text) => <li key={text}>{text}</li>)}</ul></div>
        </div>
        <p>Here every wrong part costs the same. In a real shop, a wrong lamp for an e-bike can cost more than a wrong bell.</p>
      </details>
    </>
  );
}
