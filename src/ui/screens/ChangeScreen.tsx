import { useState } from 'react';
import { changeIdeas, checkedOf } from '../../game/change';
import { decideChange, nextChange, useGame } from '../../game/store';
import {
  changeInfo, changeSimplified, dayText, eveningStory, happenedTexts, hindsight, numbers, reasonTexts, ruleText, timeLeft, tomorrowText, triedText,
} from '../../levels/change';
import {
  boxCounts, CHANGES, dayCounts, endOf, eveningOf, factShown, fitsOf, HALF_HOURS, isReadable, ODD_JOB, reasonsFor,
  type ChangeId, type Checked, type Ending, type Release,
} from '../../sim/change';
import { Evidence } from '../change/Evidence';
import { Help, HintsUsed } from '../help/Help';
import { Simplified } from '../live/LiveHead';
import { NextStop } from '../road/NextStop';

const dollars = (amount: number) => (amount < 0 ? `−$${-amount}` : `$${amount}`);

export function ChangeScreen() {
  const work = useGame((game) => game.change);
  const checked = checkedOf(work);
  const ending = endOf(checked);
  const again = (same: boolean) => {
    nextChange(same);
    window.scrollTo(0, 0);
  };
  return (
    <div className={`day morning weeks change ${ending ? '' : 'change-tonight'}`}>
      <header className="day-head">
        <h1>Someone else’s change</h1>
        {!ending && (
          <div className="change-time" data-tour="time">
            <span>Time to check</span>
            <span aria-hidden="true">{Array.from({ length: HALF_HOURS }, (_, i) => <i key={i} className={i < checked.left ? 'left' : undefined} />)}</span>
            <b>{timeLeft(checked.left)}</b>
          </div>
        )}
        <nav aria-label="Steps">
          {['Tonight', 'Afterwards'].map((name, i) => <span key={name} aria-current={(i === 1) === !!ending ? 'step' : undefined}>{name}</span>)}
        </nav>
      </header>
      {ending ? <Afterwards checked={checked} ending={ending} onAgain={again} /> : <Tonight key={work.run} checked={checked} />}
    </div>
  );
}

function Tonight({ checked }: { checked: Checked }) {
  // What goes in costs nothing to change, so it is not saved. After a reload the last replay is the best guess.
  const [release, setRelease] = useState<Release>(() => checked.replays.at(-1)?.release ?? []);
  const evening = eveningOf(checked.run);
  const toggle = (change: ChangeId) => setRelease((now) => CHANGES.filter((one) => (one === change ? !now.includes(one) : now.includes(one))));
  return (
    <main className="change-desk">
      <Help tour="change" puzzle="change" picked={changeIdeas(checked, release)} signals={{ added: release.length }} />
      <section aria-label="Five changes" data-tour="changes">
        <h2>Choose what goes live tonight. The agents’ tests are all green.</h2>
        {CHANGES.map((change) => {
          const { number, where, name, claim } = changeInfo[change];
          const isIn = release.includes(change);
          const wasRead = checked.read.includes(change);
          const fact = factShown(checked, change);
          return (
            <article key={change} className={isIn ? 'in' : undefined}>
              <div>
                <h3><span>{number}. {where}:</span> <span>{name}</span></h3>
                <p><i>{claim}</i> <span>{triedText(evening, change)}</span></p>
              </div>
              <div>
                <button type="button" aria-pressed={isIn} aria-label={`Change ${number} in tonight’s release`} onClick={() => toggle(change)}>{isIn ? 'Included ✓' : 'Add'}</button>
                {isReadable(evening, change) && !wasRead && (
                  <button type="button" className="read" disabled={checked.left < 1} aria-label={`Read change ${number}, 30 min`} onClick={() => decideChange({ do: 'read', change })}>Read, 30 min</button>
                )}
              </div>
              {wasRead && fact !== undefined && <p className="change-rule"><b>You read it:</b> <span>{ruleText(change, fact)}</span></p>}
            </article>
          );
        })}
      </section>
      <div>
        <section className="change-tomorrow" aria-label="Tomorrow">
          <p><b>Tomorrow at Harbor Hotel:</b> <span>{tomorrowText(dayCounts(evening))}</span> <span>{dayText(evening)}</span></p>
        </section>
        <Evidence checked={checked} release={release} />
        <section className="card change-sign" aria-label="The release" data-tour="sign">
          <div>
            <b>{release.length ? `In tonight: ${numbers(release)}` : 'Nothing is in tonight'}</b>
            {checked.left > 0 && <p>A half hour that you do not use brings ${ODD_JOB}.</p>}
          </div>
          <button
            type="button" className="button yellow"
            onClick={() => {
              decideChange({ do: 'sign', release });
              window.scrollTo(0, 0);
            }}
          >
            {release.length ? 'Sign and release' : 'Release nothing'}
          </button>
        </section>
      </div>
    </main>
  );
}

function Afterwards({ checked, ending, onAgain }: { checked: Checked; ending: Ending; onAgain: (same: boolean) => void }) {
  const evening = eveningOf(checked.run);
  const release = checked.signed ?? [];
  const { outcome, free, earned } = ending;
  const { tone, title, who, says } = eveningStory(evening, release, ending);
  const last = checked.replays.filter((one) => fitsOf(checked, one, release) !== 'other').at(-1);
  const box = boxCounts(evening, last?.tests);
  const missing = (['move', 'double'] as const).filter((kind) => box[kind] === 0);
  return (
    <main className="change-end">
      <section className={`card story ${tone}`} role="status">
        <h2>{title}</h2>
        <p><b>{who}</b> <span>“{says}”</span></p>
        <HintsUsed puzzles={['change']} />
      </section>
      <NextStop after="change" />
      <section className="card">
        <h2>What happened</h2>
        {happenedTexts(evening, release, ending).map((one) => (
          <div key={one.title} className={`change-happened ${one.tone}`}><b>{one.title}</b>{one.text && <p>{one.text}</p>}</div>
        ))}
      </section>
      <section className="card">
        <h2>What you signed, and on what</h2>
        <ol className="change-signed">
          {CHANGES.map((change) => (
            <li key={change} className={release.includes(change) ? 'in' : undefined}>
              <i aria-hidden="true">{changeInfo[change].number}</i>
              <b>{changeInfo[change].name}</b>
              {release.includes(change)
                ? <ul>{reasonTexts(reasonsFor(checked, release, change), missing).map((text) => <li key={text}>{text}</li>)}</ul>
                : <span>Stayed out</span>}
            </li>
          ))}
        </ol>
      </section>
      <section className="card">
        <h2>Money gained or lost</h2>
        <dl className="weeks-lines">
          <div><dt>Work saved at the hotel</dt><dd>{dollars(outcome.saved)}</dd></div>
          <div><dt>Wrong replies</dt><dd>{dollars(-outcome.wrong)}</dd></div>
          <div><dt>Nora’s new model</dt><dd>{dollars(outcome.model)}</dd></div>
          <div><dt>The date reader</dt><dd>{dollars(outcome.dates)}</dd></div>
          <div><dt>Free half hours</dt><dd>{dollars(free)}</dd></div>
          <div><dt><b>Together</b></dt><dd>{dollars(earned)}</dd></div>
        </dl>
        <p>{hindsight(ending)}</p>
        <Simplified text={changeSimplified} />
      </section>
      <section className="card change-think">
        <p><b>Think about it:</b> <span>Which changes did you have to try together, and why?</span></p>
        <div className="row">
          <button type="button" className="button pale" onClick={() => onAgain(true)}>The same evening again</button>
          <button type="button" className="button pale" onClick={() => onAgain(false)}>Another evening</button>
        </div>
      </section>
    </main>
  );
}
