import { useState } from 'react';
import { dangersOf, draftOf, happenedIn, pilesOf, rolloutIdeas, visitOf, type Happened } from '../../game/rollout';
import { decideRollout, nextRollout, setRollout, useGame } from '../../game/store';
import {
  afterText, dangerText, DORA, happenedText, hoursSplit, hoursText, juneStory, knownTexts, letterText, mondayText, newsText, noShopsText, offerTexts, rolloutSimplified, seventhText, signedStory, sizeText, toolTexts, type Tool,
} from '../../levels/rollout';
import {
  afterSigning, at, forecast, hoursOf, HOURS, KINDS, NORAS, quarterOf, resultOf, shopsIn, sizesOf, total, waveOf, WEEKS, write,
  type Late, type Signed, type Visit,
} from '../../sim/rollout';
import { Help, HintsUsed } from '../help/Help';
import { Simplified } from '../live/LiveHead';
import { Calendar } from '../rollout/Calendar';
import { NextStop } from '../road/NextStop';
import { Piles } from '../rollout/Piles';
import { Sentences } from '../rollout/Sentences';

const dollars = (amount: number) => (Math.round(amount) < 0 ? `−$${-Math.round(amount)}` : `$${Math.round(amount)}`);
const toTop = () => window.scrollTo(0, 0);

export function RolloutScreen() {
  const work = useGame((game) => game.rollout);
  const visit = visitOf(work);
  const step = visit.late ? 2 : visit.early ? 1 : 0;
  return (
    <div className={`day morning weeks change rollout ${step < 2 ? 'rollout-now' : ''}`}>
      <header className="day-head">
        <h1>One quarter</h1>
        <nav aria-label="Steps">
          {['Weeks 3 to 7', 'Weeks 8 to 13', 'June'].map((name, i) => <span key={name} aria-current={i === step ? 'step' : undefined}>{name}</span>)}
        </nav>
      </header>
      {step < 2 ? <Desk key={`${work.run} ${step}`} visit={visit} /> : visit.signed ? <Afterwards visit={visit} signed={visit.signed} /> : <June key={work.run} visit={visit} />}
    </div>
  );
}

function Log({ list }: { list: readonly Happened[] }) {
  return <ol className="rollout-log">{list.map((one) => <li key={`${one.week} ${one.what} ${'tool' in one ? one.tool : ''}`}><b>Week {one.week}</b> <span>{happenedText(one)}</span></li>)}</ol>;
}

/** Week 3 and week 8: what is known on the left, the shops in the middle, the weeks that follow on the right. */
function Desk({ visit }: { visit: Visit }) {
  const saved = useGame((game) => game.rollout.draft);
  const draft = draftOf(visit, saved);
  const quarter = quarterOf(visit.run);
  const wave = waveOf(visit);
  const late = wave === 'next';
  const came = total(quarter[wave]);
  const tried = visit.tried.includes(wave);
  const ready = tried || came === 0;
  const result = forecast(visit, draft);
  // The weeks before week 8 are over, and the same whatever is chosen now.
  const past = late ? result.weeks[at.news - 2]! : undefined;
  const lost = late && result.ended !== undefined && result.ended < at.news;
  const dangers = lost ? [] : dangersOf(result, late ? at.news : 1).slice(0, 2);
  const change = (next: Partial<Late>) => setRollout({ ...draft, ...next });
  const picked: Readonly<Record<Tool, boolean>> = { setting: draft.setting, tests: draft.tests, table: draft.table, sam: draft.sam !== 'none', guide: draft.sam === 'guide' };
  const tools: readonly Tool[] = [
    ...(visit.early?.setting ? [] : ['setting' as const]), ...(visit.early?.tests ? [] : ['tests' as const]),
    ...(late ? ['table' as const, 'sam' as const] : []), ...(picked.sam ? ['guide' as const] : []),
  ];
  const toggle = (tool: Tool) =>
    change(tool === 'sam' ? { sam: picked.sam ? 'none' : 'alone' } : tool === 'guide' ? { sam: picked.guide ? 'alone' : 'guide' } : { [tool]: !draft[tool] });
  const go = () => {
    decideRollout(late ? { do: 'late', plan: draft } : { do: 'early', plan: { setting: draft.setting, tests: draft.tests, take: draft.take } });
    toTop();
  };
  return (
    <>
      <Help tour="rollout" puzzle="rollout" picked={rolloutIdeas(visit, draft)} signals={{ tried: tried ? wave : '', opened: visit.opened.at(-1) ?? '' }} />
      <main className={`rollout-desk ${ready ? '' : 'before'}`}>
        <section aria-label="What you know">
          <div className="card rollout-letter">
            <h2>{late ? (came ? `${came} more shops` : 'Nobody else') : 'Six shops, and maybe more'}</h2>
            <p><q><Sentences list={late ? [newsText(quarter, past!.shops)] : letterText(quarter)} /></q></p>
            <p><small>{DORA}</small></p>
          </div>
          {late && (
            <div className="card">
              <h2>What happened since week 3</h2>
              <Log list={happenedIn(result, quarter, at.letter, at.news - 1)} />
              {past!.shops > 0 && visit.early!.take.includes('asks') && <p className="rollout-said"><b>Mei</b> <span>“{seventhText}”</span></p>}
            </div>
          )}
          {ready && (
            <details className="card" open={!late}>
              <summary>What you know</summary>
              <ul className="rollout-known">{knownTexts(quarter).map(({ title, text }) => <li key={title}><b>{title}</b> <span>{text}</span></li>)}</ul>
            </details>
          )}
          {ready && (
            <details className="card">
              <summary>In June you can sign one of two offers</summary>
              <ul className="rollout-known">{(['client', 'shops'] as const).map((offer) => <li key={offer}><b>{offerTexts[offer].name}</b> <span>{offerTexts[offer].text}</span></li>)}</ul>
            </details>
          )}
        </section>
        <section aria-label="The shops">
          {!tried && came > 0 && (
            <div className="rollout-first-test" data-tour="try">
              {!late && <Noras />}
              <div className="rollout-dark">
                <div className="rollout-windows" aria-hidden="true">{Array.from({ length: came }, (_, i) => <i key={i} />)}</div>
                <button type="button" className="button yellow" onClick={() => decideRollout({ do: 'try' })}>Try the reader on their slips</button>
                <p>This is only a test. No shop starts yet.</p>
              </div>
            </div>
          )}
          {late && !came && <div className="card"><p>What you build now has to be worth it for the shops that already run.</p></div>}
          {tried && <Piles piles={pilesOf(visit, draft)} setting={draft.setting || !!visit.early?.setting} result={result} onTake={(kind) => change({ take: KINDS.filter((one) => (one === kind ? !draft.take.includes(one) : draft.take.includes(one))) })} />}
          {ready && !lost && (
            <div className="rollout-tools" data-tour="tools" role="group" aria-label="Build something once">
              {tools.map((tool) => {
                const { name, cost, text } = toolTexts[tool];
                return <button key={tool} type="button" aria-pressed={picked[tool]} onClick={() => toggle(tool)}><b>{picked[tool] ? '✓ ' : ''}{name}</b> <em>{cost}</em> <small>{text}</small></button>;
              })}
            </div>
          )}
        </section>
        {ready && (
          <section aria-label="Your weeks">
            <div className="card" data-tour="weeks">
              <h2>{late ? 'Your weeks until June' : 'Your weeks, if nobody else comes'}</h2>
              <Calendar weeks={result.weeks} from={late ? at.news : 1} />
            </div>
            {dangers.length > 0 && <div className="rollout-danger" role="status">{dangers.map((one) => <p key={one.what}>{dangerText(one)}</p>)}</div>}
            <div className="card" data-tour="go">
              <p>In a normal week after June, <b>{hoursText(result.taken)}</b> of {HOURS} h are taken.</p>
              <button type="button" className="button yellow" onClick={go}>{late ? 'Work until June' : 'Work until week 8'}</button>
              <p><small>{late ? 'After this, nothing changes until June.' : 'The shops you accept and what you build stay. In week 8 you can only add.'}</small></p>
            </div>
          </section>
        )}
      </main>
    </>
  );
}

/** What was built for Nora, on the first slip of a shop that counts as she does. */
function Noras() {
  const quarter = quarterOf(0);
  const shop = shopsIn(quarter, 'first')[0]!;
  const line = shop.slip[0]!;
  return (
    <div className="card rollout-nora">
      <h2>This is what you built for Nora</h2>
      <p>She sells brake pads one by one. A box holds 2.</p>
      <p><span>The slip says: <b>{line.pieces} boxes</b></span> <i aria-hidden="true">→</i> <span>The reader writes: <b>{write(line, shop, NORAS)}</b></span> <i aria-hidden="true">→</i> <span>In the store: <b>{line.pieces * line.holds} pieces</b></span></p>
    </div>
  );
}

function Hours({ visit }: { visit: Visit }) {
  const result = resultOf(visit)!;
  const { once, each } = hoursOf(result);
  return (
    <section className="card">
      <h2>Where your {HOURS * WEEKS} hours went</h2>
      <Calendar weeks={result.weeks} />
      <p>{hoursSplit(once, each)}</p>
      <details>
        <summary>What happened, week by week</summary>
        <Log list={happenedIn(result, quarterOf(visit.run), at.letter, WEEKS)} />
      </details>
    </section>
  );
}

/** Nothing here knows what was signed, so the next quarter is told only before the signature. */
function Money({ visit }: { visit: Visit }) {
  const { money, later, owed, waiting } = resultOf(visit)!;
  return (
    <dl className="weeks-lines">
      <div><dt>This quarter, against ordinary work</dt><dd>{dollars(money)}</dd></div>
      {!visit.signed && <div><dt>The next one, if you sign nothing</dt><dd>{dollars(later)}</dd></div>}
      <div><dt>Work left over from June</dt><dd>{hoursText(owed)}</dd></div>
      <div><dt>Shops that still wait</dt><dd>{waiting}</dd></div>
    </dl>
  );
}

const OFFERS = ['client', 'shops', 'none'] as const;
function June({ visit }: { visit: Visit }) {
  const result = resultOf(visit)!;
  const { tone, title, says } = juneStory(result);
  const [chosen, setChosen] = useState<Signed | null>(null);
  const after = chosen && afterSigning(visit, chosen);
  const sign = () => {
    decideRollout({ do: 'sign', signed: chosen! });
    toTop();
  };
  return (
    <main className="change-end rollout-june">
      <div>
        <section className={`card story ${tone}`} role="status">
          <h2>{title}</h2>
          <p><b>Dora</b> <span>“{says}”</span></p>
        </section>
        <section className="card">
          <h2>{mondayText(result.taken)}</h2>
          <Money visit={visit} />
        </section>
        <section className="card rollout-offers">
          <h2>Two offers. What do you sign?</h2>
          {OFFERS.map((offer) => {
            const sizes = sizesOf(visit, offer);
            return (
              <div key={offer} role="group" aria-label={offerTexts[offer].name}>
                <p><b>{offerTexts[offer].name}</b> <span>{sizes.length ? offerTexts[offer].text : noShopsText}</span></p>
                <div className="row">
                  {sizes.map((size) => <button key={size} type="button" className="button pale" aria-pressed={chosen?.offer === offer && chosen.size === size} onClick={() => setChosen({ offer, size })}>{sizeText({ offer, size })}</button>)}
                </div>
              </div>
            );
          })}
        </section>
      </div>
      <Hours visit={visit} />
      <section className="card rollout-next">
        <h2>The next quarter</h2>
        {chosen && after ? (
          <>
            <Calendar weeks={after.each} />
            <p className={after.holds ? 'holds' : 'breaks'} role="status"><Sentences list={afterText(chosen, after)} /></p>
            <button type="button" className="button yellow" onClick={sign}>{chosen.offer === 'none' ? 'Sign nothing' : 'Sign'}</button>
          </>
        ) : <p>Choose an offer to see what it does to your weeks. You sign only after that.</p>}
      </section>
    </main>
  );
}

function Afterwards({ visit, signed }: { visit: Visit; signed: Signed }) {
  const after = afterSigning(visit, signed)!;
  const { tone, title, says } = signedStory(signed, after);
  const again = (same: boolean) => {
    nextRollout(same);
    toTop();
  };
  return (
    <main className="change-end rollout-june">
      <div>
        <section className={`card story ${tone}`} role="status">
          <h2>{title}</h2>
          <p><b>{signed.offer === 'client' && after.ends === undefined && after.holds ? 'Grace' : 'Dora'}</b> <span>“{says}”</span></p>
          <HintsUsed puzzles={['rollout']} />
        </section>
        <NextStop after="rollout" />
        <section className="card">
          <h2>Hours and money</h2>
          <p><b>{offerTexts[signed.offer].name}</b> {signed.offer !== 'none' && <span>{sizeText(signed)}</span>}</p>
          <Money visit={visit} />
          <Simplified text={rolloutSimplified} />
        </section>
      </div>
      <Hours visit={visit} />
      <section className="card">
        <h2>The next quarter</h2>
        <Calendar weeks={after.each} />
        <p><Sentences list={afterText(signed, after)} /></p>
      </section>
      <section className="card change-think">
        <p><b>Think about it:</b> <span>If another twelve shops called tomorrow, what would you have to do twelve times?</span></p>
        <div className="row">
          <button type="button" className="button pale" onClick={() => again(true)}>The same quarter again</button>
          <button type="button" className="button pale" onClick={() => again(false)}>Another quarter</button>
        </div>
      </section>
    </main>
  );
}
