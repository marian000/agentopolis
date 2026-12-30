import { choose } from '../../game/keystone';
import { accountInfo, dollars, goodsInfo, hoursOf, lastMonth, looksOf, pickPrice, resultText, smallInfo, smallPrint, stopNote, supplierOf, whoInfo } from '../../levels/keystone';
import { ACCOUNTS, COUNT, GOODS, priceOf, run, sameRule, tidy, TODAY, WHO, type Rule } from '../../sim/keystone';
import { Panel, Picks } from '../northline/parts';
import { Table } from '../summit/parts';
import { RequestCode, type Desk } from './parts';

/** The drawing board: who presses the button, and what the service takes from the agent. */
function Board({ desk: { work, seen, draft: { rule }, act } }: { desk: Desk }) {
  const plan = tidy(rule);
  const price = priceOf(work, plan);
  const same = sameRule(plan, work.rule);
  const set = (change: Partial<Rule>) => choose({ rule: { ...rule, ...change } });
  const options = <T extends Parameters<typeof pickPrice>[1]>(all: readonly T[], info: Readonly<Record<T, readonly [string, string]>>) => all.map((id) => ({ id, name: info[id][0], note: `${info[id][1]} ${pickPrice(work.built, id)}` }));
  return (
    <Panel title="What the payment service may believe" big>
      <h3>Who presses “Pay”</h3>
      <Picks label="Who presses “Pay”" wide options={options(WHO, whoInfo)} is={(id) => id === rule.who} pick={(who) => set({ who })} />
      {rule.who === 'folder' ? <p className="nl-soft">Joyce looks up everything in the folder, so the rest changes nothing.</p> : (
        <>
          <h3>That the goods came</h3>
          <Picks label="That the goods came" wide options={options(GOODS, goodsInfo)} is={(id) => id === rule.goods} pick={(goods) => set({ goods })} />
          <h3>That a new account is theirs</h3>
          <Picks label="That a new account is theirs" wide options={options(ACCOUNTS, accountInfo)} is={(id) => id === rule.account} pick={(account) => set({ account })} />
          <h3>That the amount is right</h3>
          <p className="nl-soft">The service always compares it with the order.</p>
          <Picks label="That the amount is right" wide options={[{ id: 'small' as const, name: smallInfo[0], note: `${smallInfo[1]} ${pickPrice(work.built, 'small')}` }]} is={() => rule.small} pick={() => set({ small: !rule.small })} />
        </>
      )}
      <div className="nl-send">
        <p>{same ? 'These rules are in place.' : price ? <>{price} of your {seen.hours} hours</> : 'Everything in it is built already.'}</p>
        <button type="button" className="nl-go" disabled={same || price > seen.hours} onClick={() => act({ do: 'build', rule: plan })}>{price > seen.hours ? 'Not enough hours' : 'Build it and replay'}</button>
      </div>
    </Panel>
  );
}

function Service({ title, desk: { client, seen, id }, rule }: { title: string; desk: Desk; rule: Rule }) {
  const payment = seen.payments[id]!;
  // With the folder open nothing is hidden, so today may be computed here. Everything else comes from what may be seen.
  const outcome = rule === seen.rule ? payment.outcome : run(client.payments[id]!, TODAY);
  return (
    <section className="kw-service" aria-label={title}>
      <h3>{title}</h3>
      <dl>{looksOf(client.run, payment, rule, outcome.asks).map(({ name, does, says, asks }) => <div key={name} className={asks ? 'kw-asks' : ''}><dt>{name}</dt><dd><small>{does}</small><span>{says}</span></dd></div>)}</dl>
      <p className="kw-does">{resultText(outcome)}</p>
    </section>
  );
}

/** What forty old payments say about the rules, and one request that is the same under all of them. */
export function RulesPage({ desk }: { desk: Desk }) {
  const { client: { run: firm }, draft, seen, id, show, go } = desk;
  const { now, before, payments, rule } = seen;
  const changed = !sameRule(rule, TODAY);
  const cells = (name: string, a: string, b: string) => (changed ? [name, a, b] as const : [name, a] as const);
  const of = (value: number) => `${value} of ${COUNT}`;
  const payment = payments[id]!;
  const { wrong } = payment.outcome;
  return (
    <div className="nl-page sm-build">
      <Board desk={desk} />
      <div className="nl-stack">
        <Panel title={changed ? 'Forty old payments, under your rules' : 'Forty old payments, as they went'} big>
          {changed && <p className="nl-message" role="status">{now.waits === COUNT ? 'All of them wait for Joyce.' : now.waits ? `${COUNT - now.waits} of ${COUNT} are paid without anybody. ${now.waits} wait for Joyce.` : 'All of them are paid without anybody.'}</p>}
          {!sameRule(draft.rule, rule) && <p className="nl-example">On your drawing board stand other rules. They are not built, so they do not count.</p>}
          <div className="sm-squares kw-squares" role="group" aria-label="The forty payments" key={JSON.stringify(rule)}>
            {payments.map((one) => (
              <button
                key={one.id} type="button" aria-pressed={one.id === id} className={one.outcome.wrong ? 'sm-bad' : one.outcome.asks.length ? 'kw-waits' : ''} style={{ animationDelay: `${one.id * 12}ms` }} onClick={() => show(one.id)}
                aria-label={one.outcome.wrong ? `Payment ${one.id + 1}, not what Joyce paid` : one.outcome.asks.length ? `Payment ${one.id + 1}, waits for Joyce` : `Payment ${one.id + 1}, paid by itself`}
              >{one.id + 1}</button>
            ))}
          </div>
          <p className="nl-soft">Dark waits for Joyce. Light is paid by itself. Red goes out although Joyce had stopped it, or with another amount than she paid.</p>
          <Table label="Today and your rules" head={changed ? ['', 'Today', 'Yours'] : ['', 'Today']} rows={[
            cells('People’s time a week', hoursOf(before.hours), hoursOf(now.hours)),
            cells('Bills that wait for a person', of(before.waits), of(now.waits)),
            cells('Not what Joyce paid', of(before.wrong), of(now.wrong)),
            cells('Cheaper on the same day, but too late', of(before.late), of(now.late)),
            cells('Lost by waiting, a week', dollars(before.lost), dollars(now.lost)),
            cells('Looking after the program, a week', dollars(before.care), dollars(now.care)),
          ]} />
          <p className="nl-soft">{smallPrint} The bank takes payments once a day, at noon. What waits for a person misses it.</p>
          {changed && <div className="nl-row"><button type="button" className="nl-button" onClick={() => go('tell')}>Go to your recommendation</button></div>}
        </Panel>
        <Panel title="The same request, twice">
          <p><b lang="en">{supplierOf(firm, id).name}</b>, <span>{lastMonth(firm, payment)}</span></p>
          <RequestCode firm={firm} payment={payment} />
          <div className="kw-two">
            <Service title="Today" desk={desk} rule={TODAY} />
            {changed ? <Service title="Under your rules" desk={desk} rule={rule} /> : <section className="kw-service" aria-label="Under your rules"><h3>Under your rules</h3><p className="nl-soft">You have not built any yet.</p></section>}
          </div>
          {changed && <p>The agent sends the same request both times. Only what stands behind it changes.</p>}
          {wrong === 'stopped' && <p><strong className="nl-bad">Joyce had stopped it.</strong> <span>“{stopNote(firm, payments, id)}”</span></p>}
          {wrong === 'amount' && <p><strong className="nl-bad">Joyce paid {dollars(payment.paid)}.</strong></p>}
          <div className="nl-row"><button type="button" className="nl-button" onClick={() => go('payment')}>See why the agent wants to pay it</button></div>
        </Panel>
      </div>
    </div>
  );
}
