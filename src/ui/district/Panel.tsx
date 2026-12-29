import { answer, give, isKnown, paperOf, usersOf, wouldLeave } from '../../game/district';
import {
  approveTexts, causeText, clockOf, dayName, dollars, kindTexts, newsText, patienceText, programText, sampleTexts, shopTexts, sourceTexts, timeText, triedText, valueText, whenText,
} from '../../levels/district';
import { answerTo, DAY, printOf, shopInfo, type ShopId, type SourceId } from '../../sim/district-city';
import {
  APPROVALS, callAt, comingTo, feeOf, GOOD_WEEKS, isPossible, LARGE_COST, SAMPLES, sourceOf, unopened, weekly, work,
  type Case, type City, type Kind, type News, type Order,
} from '../../sim/district';
import type { ReactNode } from 'react';
import { Options } from '../parts';
import { CaseView, Paper, requestName, whereabouts } from './Paper';
import type { Pick } from './Street';

type Choose = (pick: Pick | { readonly what: 'case'; readonly id: number }) => void;
const half = (shop: ShopId) => dollars(shopInfo[shop].once / 2);

const OrderButton = ({ city, order, tone = 'pale', children }: { city: City; order: Order; tone?: 'pale' | 'yellow'; children: ReactNode }) => (
  <button type="button" className={`button ${tone}`} disabled={!isPossible(city, order)} onClick={() => give(order)}>{children}</button>
);

function Approve({ city, shop }: { city: City; shop: ShopId }) {
  const client = city.clients[shop];
  const { family } = shopInfo[shop];
  return (
    <fieldset className="dst-approve">
      <legend>{family === 'reader' ? 'Which slips wait for your eyes before they leave?' : 'Which answers wait for your eyes before they leave?'}</legend>
      {APPROVALS.map((approve) => {
        const leaving = client.approve === approve ? 0 : wouldLeave(city, shop, approve);
        return (
          <label key={approve} className="toggle">
            <input type="radio" name={`approve-${shop}`} checked={client.approve === approve} onChange={() => give({ do: 'approve', shop, approve })} />
            <span>
              <b>{approveTexts[approve].name}</b>
              <small>{approveTexts[approve].text}</small>
              {leaving > 0 && <small className="bad">{leaving === 1 ? '1 that waits now would leave at once.' : `${leaving} that wait now would leave at once.`}</small>}
            </span>
          </label>
        );
      })}
      {shop === 'clinic' && <p>Private messages always wait for a person.</p>}
    </fieldset>
  );
}

/** What one can do about trouble at a shop. The same buttons stand in the panel of the shop. */
function Controls({ city, shop }: { city: City; shop: ShopId }) {
  const { stopped, program, status } = city.clients[shop];
  const left = unopened(city, shop).length;
  if (status !== 'runs') return null;
  const repairing = city.agents.some((one) => one.program === program) || city.jobs.some((job) => (job.kind === 'review' || job.kind === 'try') && job.program === program);
  return (
    <div className="dst-controls">
      <OrderButton city={city} order={{ do: 'stop', shop, stopped: !stopped }}>{stopped ? 'Let it run again' : 'Stop it here'}</OrderButton>
      <OrderButton city={city} order={{ do: 'search', shop }}>{left ? `Open what left without a look: ${left}` : 'Nothing left without a look'}</OrderButton>
      <OrderButton city={city} order={{ do: 'repair', program: program! }}>{repairing ? 'A repair is on its way' : 'Repair the program'}</OrderButton>
      {stopped && <p>While it is stopped, {shopTexts[shop].owner} does the work by hand and pays only for what your system did.</p>}
    </div>
  );
}

const SourceButton = ({ source, onChoose }: { source: SourceId; onChoose: Choose }) => (
  <button type="button" className="text-button" onClick={() => onChoose({ what: 'source', source })}>{sourceTexts[source].name}</button>
);

const findCase = (city: City, id: number | undefined) => [...city.waiting, ...city.record].find((one) => one.id === id);

function Asks({ city, shop }: { city: City; shop: ShopId }) {
  const { family, build, fee } = shopInfo[shop];
  const source = sourceOf(city, shop);
  const mine = city.programs.filter((one) => one.family === family && one.built);
  const request = paperOf(city, shop);
  return (
    <>
      <blockquote>“{shopTexts[shop].says}”</blockquote>
      <Paper request={request} source={source} revision={city.known[source]} />
      <p>{shopTexts[shop].work}</p>
      <dl className="dst-facts">
        <div><dt>When it starts</dt><dd>{half(shop)}</dd></div>
        <div><dt>After {GOOD_WEEKS} good weeks</dt><dd>{half(shop)}</dd></div>
        <div><dt>Every week</dt><dd>{dollars(fee)}</dd></div>
        <div><dt>In a normal week</dt><dd>{Math.round(weekly(city, shop))} {family === 'reader' ? 'slips' : 'messages'}</dd></div>
      </dl>
      <div className="dst-choices">
        <button type="button" className="button yellow" onClick={() => give({ do: 'take', shop })}>
          <span>Build a new one<small>Your agents need {timeText(work.agents)}, then you need {timeText(build)}.</small></span>
        </button>
        {mine.map(({ id }) => (
          <button key={id} type="button" className="button pale" onClick={() => give({ do: 'take', shop, reuse: id })}>
            <span>{programText(city, { id, family })}, for this shop too<small>You need {timeText(Math.ceil(build * work.reuse))}. From then on they share one program.</small></span>
          </button>
        ))}
      </div>
    </>
  );
}

/** Something needs a decision, and the clock stands still until it has an answer. */
export function Decision({ city, news, more, onChoose }: { city: City; news: News; more: number; onChoose: Choose }) {
  const { what, shop, cause, count = 0 } = news;
  const one = findCase(city, news.case);
  const program = city.programs.find(({ id }) => id === news.program);
  // Once the offer is taken, there is nothing left to decide here.
  const open = what === 'asks' && shop && city.clients[shop].status === 'asks';
  const example = news.example;
  const source = shop && sourceOf(city, shop);
  const failed = example && program && shop && source ? answerTo(example.request, source, example.revision, false, { ...program.version, ...(city.clients[shop].large ? { large: true as const } : {}) }) : undefined;
  return (
    <section className="card dst-decision" aria-label="Your decision" data-tour="decision">
      <p className="dst-when" role="status">The clock stands still{more > 0 ? ` (${more} more after this)` : ''}</p>
      <h2>{newsText(city, news)}</h2>
      {open && <Asks city={city} shop={shop} />}
      {what === 'asks' && !open && <p>You took it. Your desk shows what comes next.</p>}
      {what === 'starts' && shop && (
        <>
          <p>{triedText(count)} From now on it works on every new paper. You decide how much of it you see.</p>
          <Approve city={city} shop={shop} />
        </>
      )}
      {(what === 'found' || what === 'noticed') && shop && (
        <>
          {one && <CaseView city={city} one={one} />}
          {!one && cause && <p>{causeText(cause, shopInfo[shop].family, source!)}</p>}
          {news.source && <p>Where it comes from: <SourceButton source={news.source} onChoose={onChoose} /></p>}
          <Controls city={city} shop={shop} />
        </>
      )}
      {what === 'call' && shop && (
        <>
          <p>Too many wrong ones reached {shopTexts[shop].name} within five days. Here is one of them.</p>
          {one && <CaseView city={city} one={one} />}
          <Controls city={city} shop={shop} />
        </>
      )}
      {what === 'failed' && example && failed && shop && source && (
        <>
          <Paper request={example.request} source={source} revision={example.revision} />
          <dl className="dst-facts">
            <div><dt>The new version wrote</dt><dd>{valueText(shopInfo[shop].family, failed.got)}</dd></div>
            <div className="bad"><dt>Right is</dt><dd>{valueText(shopInfo[shop].family, failed.right)}</dd></div>
          </dl>
          {cause && <p>{causeText(cause, shopInfo[shop].family, source)}</p>}
          <p>No client has seen it. Your agents repair it again.</p>
        </>
      )}
      {what === 'gone' && <p>The other shops have heard of it. A shop that left does not come back.</p>}
      {what === 'quit' && <p>His pile is on your desk again.</p>}
      <button type="button" className={`button ${open ? 'pale' : 'yellow'}`} onClick={() => answer(news)}>{open ? 'Not now' : 'Go on'}</button>
    </section>
  );
}

const KINDS: readonly Kind[] = ['plain', 'unsure', 'note', 'private'];

function ShopView({ city, shop, onChoose }: { city: City; shop: ShopId; onChoose: Choose }) {
  const client = city.clients[shop];
  const source = sourceOf(city, shop);
  const cases = [...city.waiting, ...city.record].filter((one) => one.shop === shop).sort((a, b) => b.id - a.id);
  const rows = KINDS.flatMap((kind) => (client.proof[kind] ? [{ kind, ...client.proof[kind] }] : []));
  if (client.status === 'asks') return <Asks city={city} shop={shop} />;
  if (client.status === 'gone') return <p>{shopTexts[shop].owner} does the work without you now.</p>;
  return (
    <>
      <p>{patienceText(client.trust)}. Pays {dollars(feeOf(city, shop))} a week{client.unpaid ? ', but not this week' : ''}.</p>
      <p>Its papers and rules: <SourceButton source={source} onChoose={onChoose} /></p>
      {client.status === 'building' && <p>Your desk shows how far you are.</p>}
      {client.status === 'runs' && (
        <>
          <Approve city={city} shop={shop} />
          <Controls city={city} shop={shop} />
          <details>
            <summary>What people have checked</summary>
            <p>Version {client.version!.no}. {triedText(client.tried)}</p>
            {rows.length > 0 ? (
              <table>
                <thead><tr><th>The system</th><th>Opened</th><th>Wrong</th></tr></thead>
                <tbody>{rows.map(({ kind, seen, wrong }) => <tr key={kind}><th scope="row">{kindTexts[kind]}</th><td>{seen}</td><td>{wrong}</td></tr>)}</tbody>
              </table>
            ) : <p>Nobody has opened anything from this version yet.</p>}
            <p>{callAt(weekly(city, shop))} mistakes that {shopTexts[shop].name} notices within five days make a call.</p>
          </details>
          <details>
            <summary>More choices</summary>
            <Options label="Open some of what has left, to be sure" value={client.sample} options={SAMPLES.map((sample) => [sample, sampleTexts[sample]] as const)} onChange={(sample) => give({ do: 'sample', shop, sample })} />
            <Options label="Which model reads here?" value={client.large ? 'large' : 'small'} options={[['small', 'The small one'], ['large', 'The large one']]} onChange={(size) => give({ do: 'model', shop, large: size === 'large' })} />
            <p>The large model understands more vague ones, and costs about {dollars(weekly(city, shop) * LARGE_COST)} a week here. After a change, what people have checked starts from zero.</p>
            <div className="dst-controls">
              <OrderButton city={city} order={{ do: 'back', shop }}>Put the version before back</OrderButton>
            </div>
          </details>
        </>
      )}
      {cases.length > 0 && (
        <details>
          <summary>The last ones that came in</summary>
          <ul className="dst-cases">
            {cases.slice(0, 20).map((one: Case) => (
              <li key={one.id}>
                <button type="button" onClick={() => onChoose({ what: 'case', id: one.id })}>
                  <b>{requestName(one.request)}</b>
                  <span className={isKnown(one) && one.got !== one.right ? 'bad' : undefined}>{whereabouts(one)}</span>
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
      {(client.status === 'runs' || client.status === 'building') && (
        <details>
          <summary>Leave this client</summary>
          <p>The shop does not come back, and the others hear of it.</p>
          <div className="dst-controls"><OrderButton city={city} order={{ do: 'leave', shop }}>Leave {shopTexts[shop].name}</OrderButton></div>
        </details>
      )}
    </>
  );
}

/** A supplier says when the truck comes. It never says that the slip has changed. */
function SourceView({ city, source }: { city: City; source: SourceId }) {
  const users = usersOf(city, source);
  const prints = source === 'miller' || source === 'harbor';
  const next = users.filter((shop) => city.clients[shop].status === 'runs').flatMap((shop) => comingTo(city, shop).map((one) => ({ shop, ...one }))).sort((a, b) => a.t - b.t).slice(0, 6);
  return (
    <>
      <p>{sourceTexts[source].what}</p>
      <h3>Your clients who use it</h3>
      {users.length > 0 ? <ul>{users.map((shop) => <li key={shop}>{shopTexts[shop].name}</li>)}</ul> : <p>None yet.</p>}
      {prints && users.length > 0 && (
        <>
          <h3>The next trucks</h3>
          {next.length > 0 ? (
            <ul>{next.map(({ shop, t, count }) => <li key={`${shop} ${t}`}><b>{shopTexts[shop].name}</b> <span>{whenText(city.t, t)}, {count} slips</span></li>)}</ul>
          ) : <p>None today and tomorrow.</p>}
          <p>The slip as you know it has {printOf(city.known[source]).length + 1} columns.</p>
        </>
      )}
    </>
  );
}

export type Chosen = Pick | { readonly what: 'case'; readonly id: number };
export function Panel({ city, chosen, onChoose }: { city: City; chosen: Chosen; onChoose: Choose }) {
  const one = chosen.what === 'case' ? findCase(city, chosen.id) : undefined;
  const title = chosen.what === 'shop' ? shopTexts[chosen.shop].name : chosen.what === 'source' ? sourceTexts[chosen.source].name : 'One of them';
  return (
    <section className="card dst-panel" aria-label="What you chose">
      <h2>{title}</h2>
      {chosen.what === 'shop' && <ShopView key={chosen.shop} city={city} shop={chosen.shop} onChoose={onChoose} />}
      {chosen.what === 'source' && <SourceView city={city} source={chosen.source} />}
      {chosen.what === 'case' && (one ? (
        <>
          <CaseView city={city} one={one} />
          <button type="button" className="button pale" onClick={() => onChoose({ what: 'shop', shop: one.shop })}>Back to {shopTexts[one.shop].name}</button>
        </>
      ) : <p>It is older than two weeks, and thrown away.</p>)}
    </section>
  );
}

/** What the player could know, newest first. */
export function Diary({ city, onChoose }: { city: City; onChoose: Choose }) {
  const news = city.news.slice(-14).reverse();
  if (!news.length) return null;
  return (
    <section className="card dst-diary" aria-label="What happened" data-tour="diary">
      <h2 className="small">What happened</h2>
      <ul>
        {news.map((one, i) => (
          <li key={`${one.t} ${one.what} ${one.shop ?? one.program ?? i}`}>
            <small>{dayName(one.t - (one.what === 'week' ? 1 : 0))}, {clockOf(one.what === 'week' ? DAY - 1 : one.t)}</small>
            <span>{newsText(city, one)}</span>
            {one.case !== undefined && findCase(city, one.case) && <button type="button" className="text-button" onClick={() => onChoose({ what: 'case', id: one.case! })}>Show it</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}
