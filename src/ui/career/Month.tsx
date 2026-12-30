import { choose, offerOf, takeStep } from '../../game/career';
import { askerOf, baseInfo, blameText, checkInfo, factNames, helperOf, hoursNote, keepInfo, moneyText, pieceName, priceText, scopeOf, scoreText, tradeOf, wayText } from '../../levels/career';
import { BACK, blameOf, BUILD, EXTRA_COST, FACTS, FIRST, FLOW, GUARANTEE, HELPS, HOURS, KEEPS, knew, LIVING, LOOK, SCOPES, SCOPE_HOURS, sharing, SPARE, SURE, trialOf, type Seen, type SeenFirm, type SeenJob, type State } from '../../sim/career';
import { Panel, Picks } from '../northline/parts';
import { Name, noOffer, PaperView, type Desk } from './parts';
import { TownMap } from './TownMap';

/** What the last month brought, and why. */
function News({ seen }: { seen: Seen }) {
  const jobOf = (id: number) => seen.jobs.find(({ firm }) => firm.id === id)!;
  const book = seen.books.at(-1);
  if (!book) return null;
  return (
    <Panel title="What last month brought">
      <ul className="ca-news">
        {seen.news.map((one, i) => {
          if (one.kind === 'changed') return <li key={i}><b lang="en">{one.software}</b> <span>now writes in another way.</span></li>;
          const job = jobOf(one.firm);
          if (one.kind === 'busy') return <li key={i}><Name firm={job.firm} /> <span>The person you taught has other work now. The next change finds nobody.</span></li>;
          if (one.kind === 'stopped') return <li key={i} className="ca-bad"><Name firm={job.firm} /> <span>The system stopped. It no longer reads the records right.</span></li>;
          if (one.kind === 'back') return <li key={i} className="ca-bad"><Name firm={job.firm} /> <span>Nobody mended the system. They got {moneyText(one.money)} back.</span></li>;
          return <li key={i} className={one.rest < 0 ? 'ca-bad' : ''}><Name firm={job.firm} /> <Paid job={job} saved={one.saved} rest={one.rest} /></li>;
        })}
        {!seen.news.length && <li><span>Everything went on as before.</span></li>}
      </ul>
      <p className="nl-soft">New systems {moneyText(book.earned)}, looking after systems {moneyText(book.support)}, hours sold {moneyText(book.spare * SPARE)}, hours bought {moneyText(-book.bought * EXTRA_COST)}, paid back {moneyText(-book.back)}, your living {moneyText(-LIVING)}.</p>
    </Panel>
  );
}
function Paid({ job, saved, rest }: { job: SeenJob; saved: number; rest: number }) {
  const firm = job.firm as Parameters<typeof blameOf>[0]['firm'];
  const blame = blameOf({ ...job, firm })[0];
  const helps = saved >= firm.loses * HELPS;
  return (
    <>
      <span>{helps ? <>saves {moneyText(saved)} of {moneyText(firm.loses)} a month and paid {moneyText(rest)}.</> : <>{saved > 0 ? <>saves only {moneyText(saved)} of {moneyText(firm.loses)} a month.</> : <>loses {moneyText(-saved)} a month more than before.</>} You gave {moneyText(-rest)} back.</>}</span>{' '}
      {blame && <span>{blameText(blame.fact, job.scope)}</span>}{' '}
      {blame && !knew(job, blame.fact) && <em>You had not looked at that.</em>}
    </>
  );
}

function Offer({ desk, firm }: { desk: Desk; firm: SeenFirm }) {
  const { seen, draft, hours, act } = desk;
  const state = { ...seen, offers: seen.offers } as unknown as State;
  const { scope, piece, base } = draft;
  const program = scope !== null && scope !== 'flow';
  const step = takeStep(state, draft);
  const offer = offerOf(state, draft);
  const cost = offer && hours({ do: 'take', firm: firm.id, offer, sure: 50 });
  const mine = seen.pieces.filter(({ kind }) => kind === firm.kind);
  const chosen = typeof piece === 'number' ? mine.find(({ id }) => id === piece) : undefined;
  const trial = chosen ? trialOf(seen, firm.id, base ?? 'as', chosen.id) : [];
  const bought = cost === null ? 0 : Math.max(0, seen.used + seen.promised + cost - HOURS) - Math.max(0, seen.used + seen.promised - HOURS);
  return (
    <>
      <Panel title="What you offer">
        <Picks label="What you offer" wide options={SCOPES.map((id) => { const [name, note] = scopeOf(firm.kind, id); return { id, name, note: id === 'flow' ? `${note}. ${FLOW} h` : SCOPE_HOURS[id] ? `${note}. ${SCOPE_HOURS[id]} h more` : note }; })} is={(id) => id === scope} pick={(id) => choose({ scope: id })} />
        {program && <Picks label="A check" wide options={[{ id: 'check', name: checkInfo[0], note: checkInfo[1] }]} is={() => draft.check} pick={() => choose({ check: !draft.check })} />}
      </Panel>
      {program && (
        <Panel title="What it stands on">
          <Picks label="What it stands on" options={[{ id: 'new' as string, name: 'Build a new one', note: `${BUILD.new} h` }, ...mine.map((one) => ({ id: String(one.id), name: pieceName(one), note: `${sharing(seen as never, one.id).length} firms on it that you look after` }))]} is={(id) => id === String(piece)} pick={(id) => choose({ piece: id === 'new' ? 'new' : Number(id), base: id === 'new' ? null : base ?? 'as' })} />
          {chosen && (
            <>
              <Picks label="What you do with it" options={(['as', 'change', 'both', 'copy'] as const).map((id) => ({ id, name: baseInfo[id][0], note: baseInfo[id][1] }))} is={(id) => id === base} pick={(id) => choose({ base: id })} />
              <div className="ca-scroll">
                <table className="ca-paper">
                  <thead><tr><th>Their records</th><th>Now</th><th>With your choice</th></tr></thead>
                  <tbody>{trial.map(({ firm: one, now, after }) => <tr key={one.id}><td><Name firm={one} /></td><td className={now === false ? 'ca-no' : ''}>{scoreText(now)}</td><td className={after === false ? 'ca-no' : ''}>{scoreText(after)}</td></tr>)}</tbody>
                </table>
              </div>
            </>
          )}
        </Panel>
      )}
      {program && (
        <Panel title="Who looks after it">
          <Picks label="Who looks after it" wide options={KEEPS.map((id) => ({ id, name: keepInfo[id][0], note: keepInfo[id][1] }))} is={(id) => id === draft.keep} pick={(id) => choose({ keep: id })} />
        </Panel>
      )}
      {scope && (
        <Panel title="How sure are you that it will help?">
          <p>Help means that it saves at least half of the {moneyText(firm.loses)}.</p>
          <Picks label="How sure are you?" options={SURE.map((id) => ({ id, name: `${id}%` }))} is={(id) => id === draft.sure} pick={(sure) => choose({ sure })} />
          {cost !== null && <p>This takes <b>{cost} h</b> this month, with the hours that you promise. You have <b>{seen.own} h</b> of your own. {bought > 0 && <>You buy {bought} of them for {moneyText(bought * EXTRA_COST)}. </>}{moneyText(firm.loses * FIRST)} comes in today.</p>}
          {!step && <p className="nl-soft">Choose everything above, and how sure you are.</p>}
          <button type="button" className="nl-go" disabled={!step} onClick={() => step && act(step)}>Take this client</button>
        </Panel>
      )}
    </>
  );
}

function Firm({ desk, firm }: { desk: Desk; firm: SeenFirm }) {
  const { seen, act } = desk;
  const trade = tradeOf(firm);
  const way = seen.ways[firm.software];
  const looked = FACTS.filter((one) => firm.facts[one] !== undefined);
  return (
    <div className="nl-stack">
      <button type="button" className="nl-button ca-back" onClick={() => choose({ ...noOffer, firm: null })}>Back to the town</button>
      <section className="nl-result" aria-label="The letter">
        <p><Name firm={firm} />. <span>{trade.is}.</span> {firm.sent && <span>A firm that you helped sent them.</span>}</p>
        <p className="ca-asks"><span lang="en">{askerOf(firm)}</span>: <span>{trade.asks}</span></p>
        <p>{firm.cases} cases a month. The problem costs them {moneyText(firm.loses)} a month. They work with <b lang="en">{firm.software}</b>.</p>
      </section>
      <Panel title="Go and look">
        <p>{LOOK} h each. Nobody makes you look at everything.</p>
        <div className="nl-row">
          {FACTS.map((fact) => <button key={fact} type="button" className="nl-button" disabled={looked.includes(fact)} onClick={() => act({ do: 'look', firm: firm.id, fact })}><span>{factNames[fact][0]}</span><small>{factNames[fact][1]}</small></button>)}
          <button type="button" className="nl-button" disabled={!!way || way === 0} onClick={() => act({ do: 'try', firm: firm.id })}><span>Try their records</span><small>How {firm.software} writes, and what your programs make of it</small></button>
        </div>
        <div className="ca-papers">
          {looked.map((fact) => (
            <section key={fact} aria-label={factNames[fact][0]}>
              <h3>{fact === 'odd' ? trade.one : fact === 'keeper' ? <>Hours planned for {helperOf(firm)}, who works eight a day</> : factNames[fact][0]}</h3>
              <PaperView firm={firm} fact={fact} />
            </section>
          ))}
          {way !== undefined && <section aria-label="Their records"><h3>How {firm.software} writes</h3><p>{wayText(way)[0]}. {wayText(way)[1]}.</p></section>}
        </div>
      </Panel>
      <Offer desk={desk} firm={firm} />
    </div>
  );
}

export function MonthPage({ desk }: { desk: Desk }) {
  const { seen, draft, act, go } = desk;
  const firm = seen.offers.find(({ id }) => id === draft.firm);
  const taken = seen.jobs.filter(({ since }) => since === seen.month);
  const broken = seen.jobs.filter(({ stopped }) => stopped !== null);
  const owed = broken.filter(({ stopped, since }) => stopped! - since <= GUARANTEE).reduce((sum, { firm: { loses } }) => sum + loses * BACK, 0);
  const { soon } = seen;
  return (
    <div className="nl-page ca-month">
      <div className="nl-stack">
        {(soon || broken.length > 0) && (
          <section className="nl-panel ca-notice" aria-label="A notice">
            {soon && <p><b lang="en">{soon.software}</b> writes: from next month our files change. {soon.from % 2 !== soon.to % 2 ? <>{wayText(soon.to)[0]}.</> : <>{wayText(soon.to)[1]}.</>}</p>}
            {broken.length > 0 && <p>{broken.length === 1 ? 'One system has stopped.' : <>{broken.length} systems have stopped.</>} {owed > 0 ? <>If nobody mends what is still under guarantee, you pay back {moneyText(owed)}.</> : 'The guarantee is over, so nobody asks for money.'}</p>}
            <button type="button" className="nl-button" onClick={() => go('systems')}>See your systems</button>
          </section>
        )}
        <section className="nl-panel nl-list" aria-label="Letters">
          <h2 className="nl-mid">Letters this month</h2>
          <ul>
            {seen.offers.map((one) => (
              <li key={one.id}>
                <button type="button" aria-pressed={one.id === draft.firm} onClick={() => choose({ ...noOffer, firm: one.id })}>
                  <span><Name firm={one} /></span> <i>{moneyText(one.loses)}</i>
                  <small>{tradeOf(one).is}</small>
                </button>
              </li>
            ))}
            {taken.map((job) => <li key={job.firm.id} className="ca-taken"><Name firm={job.firm} /> <span>Taken. {scopeOf(job.firm.kind, job.scope)[0]}</span></li>)}
          </ul>
          <p className="nl-soft">A letter that you do not answer is gone next month.</p>
        </section>
        <Panel title="When you are done">
          <p>{seen.own > 0 ? <>The {seen.own} hours that you do not use are sold to an agency for {moneyText(SPARE)} each.</> : 'All your own hours of this month are used.'}</p>
          <button type="button" className="nl-go" onClick={() => act({ do: 'next' })}>End the month</button>
        </Panel>
      </div>
      <div className="nl-stack">
        {!firm && <TownMap desk={desk} />}
        {!firm && <News seen={seen} />}
        {firm ? <Firm key={firm.id} desk={desk} firm={firm} /> : (
          <Panel title="Open a letter" big>
            <p>Every firm asks for an AI. What they need is in their papers.</p>
            <p>{priceText}</p>
            <p className="nl-soft">{hoursNote}</p>
          </Panel>
        )}
      </div>
    </div>
  );
}
