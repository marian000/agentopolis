import { choose, withField } from '../../game/summit';
import { checkInfo, customerOf, decisionText, hoursText, howInfo, infoNames, monthly, reasonText, routeHours, routeInfo, sameText, wrongText } from '../../levels/summit';
import { CARE, CHECKS, CLAIMS, FIELDS, HOWS, LOOKUP, PRICE, priceOf, sameVersion, tidy, TODAY, totalOf, writesAll, type Version } from '../../sim/summit';
import { Panel, Picks } from '../northline/parts';
import { Flow, Table, type Desk } from './parts';

/** The drawing board: how the work is shared, who checks, and which fields a lookup writes. */
function Board({ desk: { work, seen, draft, act } }: { desk: Desk }) {
  const { version } = draft;
  const { built } = work;
  const plan = tidy(version);
  const price = priceOf(work, plan);
  const same = sameVersion(plan, work.version);
  const set = (change: Partial<Version>) => choose({ version: { ...version, ...change } });
  const route = routeHours(built);
  return (
    <Panel title="What you build" big>
      <h3>Who does the work</h3>
      <Picks label="Who does the work" wide options={HOWS.map((id) => ({ id, name: howInfo[id][0], note: `${howInfo[id][1]} ${hoursText(built.includes(id), PRICE[id])}` }))} is={(id) => id === version.how} pick={(how) => set({ how, route: how !== 'fixed' && version.route })} />
      {version.how !== 'fixed' && <Picks label="Easy claims" wide options={[{ id: 'route', name: routeInfo[0], note: `${routeInfo[1]} ${hoursText(route === 0, route)}` }]} is={() => version.route} pick={() => set({ route: !version.route })} />}
      <h3>Who checks</h3>
      <Picks label="Who checks" wide options={CHECKS.map((id) => ({ id, name: checkInfo[id][0], note: `${checkInfo[id][1]} ${hoursText(built.includes(id), PRICE[id])}` }))} is={(id) => id === version.check} pick={(check) => set({ check })} />
      <h3>Fields that a lookup writes</h3>
      {writesAll(plan) ? <p className="nl-soft">The history reader still sees every claim, so it still writes all five.</p>
        : <Picks label="Fields that a lookup writes" options={FIELDS.map((id) => ({ id, name: infoNames[id], note: hoursText(built.includes(id), PRICE.lookup) }))} is={(id) => version.keep.includes(id)} pick={(field) => set({ keep: withField(version.keep, field) })} />}
      <div className="nl-send">
        <p>{same ? 'This is the version that you have.' : price ? <>{price} of your {seen.hours} hours</> : 'Everything in it is built already.'}</p>
        <button type="button" className="nl-go" disabled={same || price > seen.hours} onClick={() => act({ do: 'build', version: plan })}>{price > seen.hours ? 'Not enough hours' : 'Build it and replay'}</button>
      </div>
    </Panel>
  );
}

/** What forty old claims say about the version, and the way of each through it. */
export function BuildPage({ desk }: { desk: Desk }) {
  const { client, work, seen, id, show, go } = desk;
  const { now, before, claims } = seen;
  const changed = !sameVersion(work.version, TODAY);
  const cells = (name: string, a: string | number, b: string | number) => (changed ? [name, a, b] as const : [name, a] as const);
  const opened = claims[id]!.open;
  const { name, what, amount } = customerOf(client.run, id);
  const full = (of: typeof now) => FIELDS.filter((field) => of.written[field] === CLAIMS).length + 15;
  const lookups = now.bill.lookups > 0 ? [cells('Of that, lookups', monthly(0), monthly(now.bill.lookups))] : [];
  return (
    <div className="nl-page sm-build">
      <Board desk={desk} />
      <div className="nl-stack">
        <Panel title={changed ? 'Forty old claims, through your version' : 'Forty old claims, through the system of today'} big>
          {changed && <p className="nl-message" role="status">{sameText(seen.same)}</p>}
          <div className="sm-squares" role="group" aria-label="The forty claims" key={JSON.stringify(work.version)}>
            {claims.map((one) => (
              <button key={one.id} type="button" aria-pressed={one.id === id && !!opened} aria-label={one.wrong ? `Claim ${one.id + 1}, wrong` : `Claim ${one.id + 1}, right`} className={one.wrong ? 'sm-bad' : one.wrongBefore ? 'sm-better' : ''} style={{ animationDelay: `${one.id * 12}ms` }} onClick={() => show(one.id)}>{one.id + 1}</button>
            ))}
          </div>
          <p className="nl-soft">Red is wrong, by what Doug’s desk found out later. Blue was wrong before and is right now. Press a claim to follow it.</p>
          <Table label="The old system and your version" head={changed ? ['Of 40 claims', 'Today', 'Yours'] : ['Of 40 claims', 'Today']} rows={[
            cells('Wrong decisions', before.wrong, now.wrong),
            cells('Mistakes that the check found', before.caught, now.caught),
            cells('Mistakes that the reviewer missed too', before.both, now.both),
            cells('Right answers sent back for nothing', before.needless, now.needless),
            cells(`Answers after ${seen.patience} seconds`, before.late, now.late),
            cells('Fields written on every claim', `${full(before)} of 20`, `${full(now)} of 20`),
            cells('Bill for a month', monthly(totalOf(before.bill)), monthly(totalOf(now.bill))),
            cells('Of that, model calls', monthly(before.bill.calls), monthly(now.bill.calls)),
            cells('Of that, looking after models', monthly(before.bill.care), monthly(now.bill.care)),
            ...lookups,
          ]} />
          <p className="nl-soft">Every model needs somebody who tests it when it changes, about ${CARE} a week. A lookup needs ${LOOKUP}.</p>
          {changed && <div className="nl-row"><button type="button" className="nl-button" onClick={() => go('readers')}>Who reads what it writes</button><button type="button" className="nl-button" onClick={() => go('tell')}>Go to your recommendation</button></div>}
        </Panel>
        {opened && (
          <Panel title="Follow one claim through this version">
            <p><b lang="en">{name}</b>, <span>{what}</span>. <b>{decisionText(opened.claim, amount, opened.now.wrong)}.</b></p>
            <p>{opened.now.wrong ? <><strong className="nl-bad">Wrong.</strong> <span>{wrongText[opened.now.wrong]}</span></> : <><strong className="nl-good">Right.</strong> <span>{reasonText(opened.claim)}</span></>}</p>
            <Flow desk={desk} now />
          </Panel>
        )}
      </div>
    </div>
  );
}
