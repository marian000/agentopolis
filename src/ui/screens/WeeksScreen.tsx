import { useState, type ReactNode } from 'react';
import { canDo, casesIn, firmOf, hasProof, hoursOf, nextFor, roomsOf, weeksIdeas, type Next, type Room } from '../../game/weeks';
import { answerPhone, decideWeek, newWeeks, sortCase, useGame, type MorningWork, type WeeksWork } from '../../game/store';
import { gusSays, people, pileNames, pileStory, tripInfo } from '../../levels/morning';
import {
  contractOf, endStory, kindNames, lineText, noraLook, noraPiles, openingAgain, openings, ownerSays, priceInfo, proofText, searchInfo, shopInfo, slipText, startStory, stopNames, stopSays, supportInfo,
  testRows, wareInfo, weeksSimplified, wishNames, wishNote, wishText,
} from '../../levels/weeks';
import { driveTo, noraParts, oddJobs, parkedAt } from '../../map/weeks';
import { backAt, END, mornings, partsOf, PILES, WEEK_HOURS } from '../../sim/morning';
import {
  buildLeft, careOf, casesOf, check, coming, countWeek, feeOf, goalOf, hasWish, isOver, isRunning, KINDS, minutesFor, ODD_PAY, PRICES, priceOf, reply, resultOf, searchesOf, SHOPS, SUPPORTS, wares, waresOf, ways, weeklyOf, WEEKS, WISHES,
  type Firm, type Line, type Offer, type Reply, type Shop,
} from '../../sim/weeks';
import { callers } from '../../sim/yesterday';
import frank from '../art/frank.svg';
import { Portrait } from '../contracts/Portrait';
import { useScene } from '../frank/DayFrame';
import { Help, HintsUsed } from '../help/Help';
import { Choice, Simplified } from '../live/LiveHead';
import { clockText, Controls, Minutes, Strip, StripHours, useMorningClock } from '../morning/clock';
import { Garage } from '../morning/Garage';
import { LinkButton } from '../parts';
import { BikeShop } from '../weeks/Shop';
import { Town } from '../weeks/Town';
import { NextStop } from '../road/NextStop';

const dollars = (amount: number) => (amount < 0 ? `−$${-amount}` : `$${amount}`);
const roomNames: Readonly<Record<Room, string>> = { watch: 'Visit', meeting: 'Offer', workshop: 'Workshop', after: 'After the start' };

/** What the button of a client says. Everything but the visit opens the room where it is done. */
const nextNames: Readonly<Record<Next, string>> = {
  visit: 'Watch for a morning',
  meet: 'Look at the cases, then make an offer',
  sign: 'Make an offer',
  build: 'Let the agents build',
  test: 'Test it',
  fix: 'Repair the mistake',
  launch: 'Start it',
  wait: 'Try again next week',
  wish: 'Answer a wish',
  runs: 'See how it runs',
  over: 'It is over',
};
const roomFor: Readonly<Record<Next, Room>> = {
  visit: 'watch', meet: 'watch', sign: 'meeting', build: 'workshop', test: 'workshop', fix: 'workshop', launch: 'workshop', wait: 'workshop', wish: 'after', runs: 'after', over: 'after',
};

export function WeeksScreen() {
  const work = useGame((game) => game.weeks);
  const firm = firmOf(work);
  const [place, setPlace] = useState<{ readonly shop: Shop; readonly room: Room } | null>(null);
  const over = isOver(firm);
  const rooms = place ? roomsOf(firm, place.shop) : [];
  // A system that was switched off closes its workshop.
  const room = place && (rooms.includes(place.room) ? place.room : rooms.at(-1));

  function go(shop: Shop | null, next?: Room) {
    setPlace(shop ? { shop, room: next ?? roomFor[nextFor(firm, shop)] } : null);
    window.scrollTo(0, 0);
  }

  return (
    <div className="day morning weeks">
      <header className="day-head">
        <h1>{place && !over ? shopInfo[place.shop].name : 'Your first four weeks'}</h1>
        <div className="weeks-money" data-tour="money">
          {!over && <span>Week <b>{firm.week}</b> of {WEEKS}</span>}
          <span>
            Bank <b>{dollars(firm.bank)}</b>
          </span>
          {!over && <span>Hours left <b>{firm.hours}</b></span>}
        </div>
        {place && !over && (
          <nav aria-label="Rooms">
            <button type="button" onClick={() => go(null)}>Back to the map</button>
            {rooms.map((one) => (
              <button key={one} type="button" aria-current={one === room ? 'step' : undefined} onClick={() => go(place.shop, one)}>
                {roomNames[one]}
              </button>
            ))}
          </nav>
        )}
      </header>
      {over ? (
        <End work={work} firm={firm} onNew={() => go(null)} />
      ) : place && room ? (
        <Client key={`${work.run}-${place.shop}`} work={work} firm={firm} shop={place.shop} room={room} go={(next) => go(place.shop, next)} toTown={() => go(null)} />
      ) : (
        <InTown work={work} firm={firm} go={go} />
      )}
    </div>
  );
}

const WeeksHelp = ({ work }: { work: WeeksWork }) => <Help puzzle="weeks" picked={weeksIdeas(work)} signals={{}} />;

const Face = ({ shop }: { shop: Shop }) => (shop === 'frank' ? <img src={frank} alt="Frank" /> : <Portrait name="Nora" look={noraLook} />);

const Owner = ({ shop, children }: { shop: Shop; children: ReactNode }) => (
  <div className="frank-says">
    <Face shop={shop} />
    <p aria-live="polite">“{children}”</p>
  </div>
);

const Lines = ({ lines }: { lines: readonly Line[] }) => (
  <dl className="weeks-lines">
    {lines.map(({ id, shop, amount }, i) => (
      <div key={i}>
        <dt>{lineText(id, shop)}</dt>
        <dd>{dollars(amount)}</dd>
      </div>
    ))}
  </dl>
);

/* The town */

function InTown({ work, firm, go }: { work: WeeksWork; firm: Firm; go: (shop: Shop) => void }) {
  const { scene, play, skip, clear } = useScene();
  const [chosen, setChosen] = useState<Shop>('nora');
  const last = firm.bills.at(-1);
  const odd = Math.max(0, Math.floor(firm.hours));

  function visit(shop: Shop) {
    // Saved before the drive, so a reload cannot take it back.
    decideWeek({ do: 'visit', shop });
    setChosen(shop);
    play(driveTo(shop), () => go(shop));
  }

  function endWeek() {
    decideWeek({ do: 'end' });
    if (odd > 0 && firm.week < WEEKS) play(oddJobs, clear);
  }

  return (
    <>
      <section className="day-map" aria-label="The town">
        <Town chosen={chosen} running={SHOPS.filter((shop) => isRunning(firm.jobs[shop]))} parked={parkedAt(null)} scene={scene} onShop={setChosen} />
        <div className="corner weeks-last" role="status">
          {last ? (
            <>
              <h2>Week {last.week} is over</h2>
              <Lines lines={last.lines} />
            </>
          ) : (
            <>
              <h2>You start with $0</h2>
              <p>Two shops could need you. You have {WEEK_HOURS} hours a week, and whatever is left goes to odd jobs for ${ODD_PAY} an hour.</p>
            </>
          )}
        </div>
        <div className="corner weeks-coming" data-tour="coming">
          <h2>What is coming</h2>
          <table className="evidence tight numbers-right">
            <thead>
              <tr>
                <th scope="col">Week</th>
                <th scope="col">In</th>
                <th scope="col">Rent</th>
                <th scope="col">Care</th>
              </tr>
            </thead>
            <tbody>
              {coming(firm).map(({ week, fees, rent, care, counts }) => (
                <tr key={week}>
                  <th scope="row">
                    {week}
                    {counts.map((shop) => <small key={shop}>{shopInfo[shop].person} counts again</small>)}
                  </th>
                  <td>{dollars(fees)}</td>
                  <td className={rent ? 'below' : undefined}>{dollars(-rent || 0)}</td>
                  <td>{care} h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Help tour="weeks" puzzle="weeks" picked={weeksIdeas(work)} active={!scene} signals={{}} />
      </section>
      <section className="tray" aria-label="Your week">
        <div className="firm-clients" data-tour="jobs">
          {SHOPS.map((shop) => <JobCard key={shop} firm={firm} shop={shop} isChosen={shop === chosen} isBusy={scene !== null} onVisit={() => visit(shop)} onOpen={() => go(shop)} />)}
        </div>
        <div className="firm-foot" data-tour="end">
          {scene ? (
            <button type="button" className="button pale" onClick={skip}>Skip the drive</button>
          ) : (
            <>
              <span>
                {odd > 0 ? <>Hours for odd jobs: <b>{odd}</b>, that is <b>${odd * ODD_PAY}</b></> : 'No hours left for odd jobs.'}
              </span>
              {firm.week === WEEKS && SHOPS.some((shop) => firm.jobs[shop].deal && firm.jobs[shop].live === null) && <span className="below">What does not run today goes back.</span>}
              <button type="button" className="button yellow" onClick={endWeek}>End week {firm.week}</button>
            </>
          )}
        </div>
      </section>
    </>
  );
}

function JobCard({ firm, shop, isChosen, isBusy, onVisit, onOpen }: { firm: Firm; shop: Shop; isChosen: boolean; isBusy: boolean; onVisit: () => void; onOpen: () => void }) {
  const job = firm.jobs[shop];
  const next = nextFor(firm, shop);
  const story = startStory(shop, firm);
  const { name, quote, about } = shopInfo[shop];
  const left = buildLeft(job);
  const hours = next === 'build' ? left : hoursOf[next];
  const isShort = hoursOf[next] > firm.hours;
  // The first contract is over, so this is not the same offer again.
  const isAgain = job.trouble === 'unsafe' && (next === 'meet' || next === 'sign');
  return (
    <section className={isChosen ? 'firm-client weeks-job chosen' : 'firm-client weeks-job'} aria-label={name}>
      <div className="row">
        <Face shop={shop} />
        <div>
          <h2>{name}</h2>
          <p>
            {story ? <><b>{story.title}.</b> {story.text}</> : job.deal ? `${wareInfo[job.deal.ware].name}. ${left > 0 ? `${left} h of work left.` : 'Built, and not running yet.'}` : job.visited ? about : `“${quote}”`}
          </p>
        </div>
      </div>
      <div className="row">
        {next === 'visit' ? (
          <button type="button" className="button yellow" disabled={isBusy || isShort} onClick={onVisit}>{nextNames.visit}</button>
        ) : (
          <button type="button" className="button pale" disabled={isBusy} onClick={onOpen}>{isAgain ? 'Make a new offer' : nextNames[next]}</button>
        )}
        {hours > 0 && <b>{hours} h</b>}
        {isShort && <span>Not enough hours this week.</span>}
      </div>
    </section>
  );
}

/* One client */

interface RoomProps {
  work: WeeksWork;
  firm: Firm;
  shop: Shop;
  go: (room: Room) => void;
  toTown: () => void;
}

function Client({ room, ...props }: RoomProps & { room: Room }) {
  switch (room) {
    case 'watch':
      return <Watch {...props} />;
    case 'meeting':
      return <Meeting {...props} />;
    case 'workshop':
      return <Workshop {...props} />;
    case 'after':
      return <After {...props} />;
  }
}

interface Case {
  readonly id: string;
  readonly at: number;
  readonly minutes: number;
  readonly who: string;
  readonly text: string;
  readonly steps: readonly string[];
}

function casesOfVisit(shop: Shop, { cast }: Firm): readonly Case[] {
  return shop === 'frank'
    ? mornings[cast.frank].trips.map((trip, i) => ({ id: trip.id, at: trip.at, minutes: backAt(trip) - trip.at, ...tripInfo[trip.id]!, steps: [gusSays(cast.frank, i)] }))
    : searchesOf(cast.nora).map(({ id, at, kind }) => ({
        id, at, minutes: minutesFor(kind), who: searchInfo[id]!.typed, text: searchInfo[id]!.text,
        steps: ways[kind].map(({ stop, minutes }) => `${stopNames[stop]}, ${minutes} min: ${stopSays(id, stop)}`),
      }));
}

const noraDoing = { rest: 'Repairs bikes', walk: 'Looks in a catalog', talk: 'Opens page after page', wait: 'Waits on the phone' };

function Watch({ work, firm, shop, go }: RoomProps) {
  const { cast } = firm;
  const isFrank = shop === 'frank';
  const { trips } = mornings[cast.frank];
  const searches = searchesOf(cast.nora);
  const clock = useMorningClock(0);
  const [open, setOpen] = useState<string | null>(null);
  const parts = isFrank ? partsOf('dana', cast.frank, trips) : noraParts(searches);
  const piles: readonly string[] = isFrank ? PILES : KINDS;
  const nameOf = (pile: string) => (isFrank ? pileNames[pile as keyof typeof pileNames] : kindNames[pile as keyof typeof kindNames]);
  const isSorted = casesIn(shop, cast).every(({ id }) => work.piles[id]);
  const next = nextFor(firm, shop);
  return (
    <div className="morning-page">
      <section className="card weeks-scene">
        <h2>{shopInfo[shop].name}, 8:00 to 10:00</h2>
        {isFrank ? <Garage problem={cast.frank} trips={trips} time={clock.time} /> : <BikeShop searches={searches} time={clock.time} />}
        <Controls clock={clock} trips={isFrank ? trips : searches.map(({ at }) => ({ at, wait: 0 }))} next={isFrank ? undefined : 'Jump to the next search'} />
        <div>
          <Strip parts={parts} until={END} now={clock.time} />
          <StripHours />
          <Minutes parts={parts} names={isFrank ? people.dana.doing : noraDoing} until={END} />
        </div>
      </section>
      <section className="card">
        <div className="row spread">
          <h2>{isFrank ? 'What did Dana ask Gus?' : 'What did Nora look for?'}</h2>
          <WeeksHelp work={work} />
        </div>
        <p aria-live="polite">{isFrank ? pileStory(cast.frank, work.piles as MorningWork['piles']) : noraPiles(cast, work.piles)}</p>
        <ul className="questions-asked weeks-cases">
          {casesOfVisit(shop, firm).map(({ id, at, minutes, who, text, steps }) => {
            const pile = work.piles[id];
            const isOpen = open === id;
            return (
              <li key={id}>
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : id)}>
                  <b>{clockText(at)}</b>
                  <span>{who}</span>
                  <small>{minutes} min</small>
                  <strong className={pile ? `pile-${piles.indexOf(pile)}` : ''}>{pile ? nameOf(pile) : 'Not sorted'}</strong>
                </button>
                {isOpen && (
                  <div>
                    <p className="said">“{text}”</p>
                    {steps.map((step) => <p key={step}>{step}</p>)}
                    <div className="chips" role="group" aria-label="Which pile">
                      {piles.map((one) => (
                        <button key={one} type="button" aria-pressed={pile === one} onClick={() => sortCase(id, one)}>
                          {nameOf(one)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <div className="foot">
          {next === 'meet' ? (
            <>
              {!isSorted && <p>You can go to the meeting now. But what will you say when {shopInfo[shop].person} asks how you know?</p>}
              <button type="button" className="button yellow" disabled={!canDo(firm, { do: 'meet', shop })} onClick={() => { decideWeek({ do: 'meet', shop }); go('meeting'); }}>
                Meet {shopInfo[shop].person}, {hoursOf.meet} h
              </button>
              {!canDo(firm, { do: 'meet', shop }) && <p>Not enough hours this week.</p>}
            </>
          ) : (
            <button type="button" className="button yellow" onClick={() => go(roomFor[next])}>Go on</button>
          )}
        </div>
      </section>
    </div>
  );
}

function Meeting({ work, firm, shop, go }: RoomProps) {
  const { cast, jobs } = firm;
  const { deal, trouble } = jobs[shop];
  const [offer, setOffer] = useState<Offer>(deal ?? { ware: waresOf[shop][0]!, price: 'normal', support: 'hour' });
  const [answer, setAnswer] = useState<{ readonly offer: Offer; readonly reply: Reply; readonly again: boolean } | null>(null);
  const proof = hasProof(shop, cast, work.piles);
  const { ware } = offer;
  const isAdvice = ware === 'advice';
  const { hours, care } = wares[ware];
  const counter = answer && !answer.reply.yes ? answer.reply.counter : null;

  function change(next: Partial<Offer>) {
    setOffer({ ...offer, ...next });
  }
  function propose(next: Offer) {
    const reaction = reply(cast, shop, next, proof, trouble);
    setOffer(next);
    setAnswer({ offer: next, reply: reaction, again: trouble === 'unsafe' });
    if (reaction.yes) decideWeek({ do: 'sign', shop, offer: next, proof });
  }

  return (
    <div className="morning-page">
      <section className="card whole-row">
        <div className="row spread">
          <Owner shop={shop}>{answer ? ownerSays(shop, cast, answer.offer, answer.reply, answer.again) : deal ? 'We shook hands. Now show me.' : trouble === 'unsafe' ? openingAgain : openings[shop]}</Owner>
          <WeeksHelp work={work} />
        </div>
      </section>
      <section className="card">
        <h2>1. What do you offer?</h2>
        <div className="stack">
          {waresOf[shop].map((one) => (
            <Choice key={one} {...wareInfo[one]} side={`$${wares[one].price}, ${wares[one].hours} h`} on={ware === one} disabled={deal !== null} onClick={() => change({ ware: one })} />
          ))}
        </div>
        <h2>How do you know?</h2>
        {proof ? <p>{proofText(shop, cast)}</p> : <p>You have no proof yet. Sort the cases from your visit first.</p>}
      </section>
      <section className="card">
        <h2>2. And after the start?</h2>
        <div className="stack">
          {SUPPORTS.map((one) => <Choice key={one} {...supportInfo[one]} on={!isAdvice && offer.support === one} disabled={deal !== null || isAdvice} onClick={() => change({ support: one })} />)}
        </div>
        <h2>3. For how much?</h2>
        <div className="plan-cards few">
          {PRICES.map((one) => <Choice key={one} name={priceInfo[one]} side={`$${priceOf({ ...offer, price: one })}`} on={!isAdvice && offer.price === one} disabled={deal !== null || isAdvice} onClick={() => change({ price: one })} />)}
        </div>
      </section>
      <section className="card">
        <h2>The contract</h2>
        <dl className="weeks-contract">
          {contractOf(shop, cast, offer).map(([part, text]) => (
            <div key={part}>
              <dt>{part}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p>
          <b>${isAdvice ? wares.advice.price : priceOf(offer)}</b> once, <b>${isAdvice ? wares.advice.weekly : weeklyOf(offer)}</b> every week.
        </p>
        <p>
          Your time: <b>{hours} h</b> to build, <b>{offer.support !== 'none' || isAdvice ? care : 0} h</b> or more every week.
        </p>
        <div className="foot">
          {deal ? (
            <button type="button" className="button yellow" onClick={() => go(roomFor[nextFor(firm, shop)])}>{deal.ware === 'advice' ? 'Go on' : 'Go to your workshop'}</button>
          ) : (
            <div className="row">
              <button type="button" className="button yellow" onClick={() => propose(offer)}>Make this offer</button>
              {counter && <button type="button" className="button pale" onClick={() => propose(counter)}>Say yes to ${priceOf(counter)}</button>}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Workshop({ work, firm, shop, go, toTown }: RoomProps) {
  const job = firm.jobs[shop];
  const { deal, built, slip, tested, trouble, live } = job;
  const { cast } = firm;
  const { ware } = deal!;
  const left = buildLeft(job);
  const total = wares[ware].hours;
  const rows = tested && trouble === null ? testRows(shop, cast, ware, check(cast, ware, 'new').solved) : null;
  const act = (move: 'build' | 'test' | 'fix' | 'launch') => () => {
    decideWeek({ do: move, shop });
    if (move !== 'launch') return;
    const after = firmOf(useGame.getState().weeks).jobs[shop];
    if (after.live !== null) go('after');
    // The owner switched it off. The town tells why.
    else if (!after.deal) toTown();
  };
  const can = (move: 'build' | 'test' | 'fix' | 'launch') => canDo(firm, { do: move, shop });
  const next = nextFor(firm, shop);
  return (
    <div className="morning-page">
      <section className="card">
        <div className="row spread">
          <h2>{wareInfo[ware].name}</h2>
          <WeeksHelp work={work} />
        </div>
        <p>{left > 0 ? 'Your agents write the code. You explain, read and check, and that takes your hours.' : 'The agents say that everything is done.'}</p>
        <progress max={total} value={built} aria-label="Hours of work done" />
        <p><b>{built}</b> of {total} h</p>
        {left > 0 && firm.hours > 0 && (
          <button type="button" className="button yellow" disabled={!can('build')} onClick={act('build')}>
            Build for {Math.min(left, firm.hours)} h
          </button>
        )}
        {next !== 'build' && live === null && (
          <div className="stack">
            <button type="button" className="button pale" disabled={!can('test')} onClick={act('test')}>Test with five new cases, {hoursOf.test} h</button>
            {slip === 'known' && <button type="button" className="button yellow" disabled={!can('fix')} onClick={act('fix')}>Repair the mistake, {hoursOf.fix} h</button>}
            <button type="button" className="button yellow" disabled={!can('launch')} onClick={act('launch')}>Start it at {shopInfo[shop].name}</button>
          </div>
        )}
        {firm.hours < hoursOf[next] && <p>Not enough hours this week. The rest can wait until Monday.</p>}
        {!tested && next === 'test' && <p>Nobody has tried it yet. {shopInfo[shop].person} pays the second half when it starts.</p>}
        {next === 'wait' && <p>{shopInfo[shop].person} needs a few days before the next try.</p>}
      </section>
      <section className="card">
        <h2>What the test shows</h2>
        <div aria-live="polite">
          {trouble === 'slip' ? (
            <p>{startStory(shop, firm)!.text}</p>
          ) : rows ? (
            <>
              <table className="evidence tight">
                <thead>
                  <tr>
                    <th scope="col">New case</th>
                    <th scope="col">What happened</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ text, said, works }) => (
                    <tr key={text}>
                      <th scope="row">{text}</th>
                      <td className={works ? undefined : 'below'}>{said}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                <b>{slip === 'known' ? 'And one mistake:' : 'Repaired:'}</b> {slipText(cast, ware).seen}
              </p>
            </>
          ) : (
            <p>Five cases that you have not seen before, and that nobody showed to the agents.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function After({ work, firm, shop }: RoomProps) {
  const job = firm.jobs[shop];
  const story = startStory(shop, firm)!;
  const wants = hasWish(job, firm.week);
  const count = countWeek(job);
  // Only what the system cannot do is left of the morning.
  const { cast } = firm;
  const { solved } = check(cast, job.deal!.ware, 'seen');
  const trips = mornings[cast.frank].trips.filter((_, i) => !solved[i]);
  const searches = searchesOf(cast.nora).filter((_, i) => !solved[i]);
  const clock = useMorningClock(0);
  const parts = shop === 'frank' ? partsOf('dana', cast.frank, trips) : noraParts(searches);
  return (
    <div className="morning-page">
      <section className={`card weeks-after story ${story.tone}`} role="status">
        <div className="row spread">
          <h2>{story.title}</h2>
          <WeeksHelp work={work} />
        </div>
        <p>{story.text}</p>
        <dl className="weeks-lines">
          <div><dt>Every week, from next week</dt><dd>{dollars(feeOf(job, firm.week + 1))}</dd></div>
          <div><dt>Your care, next week</dt><dd>{careOf(job, firm.week + 1)} h</dd></div>
          <div><dt>So far</dt><dd>{dollars(job.earned)}</dd></div>
          <div><dt>Your hours so far</dt><dd>{job.spent} h</dd></div>
        </dl>
        {count !== null && count > firm.week && <p>{shopInfo[shop].person} counts again in week {count}. You promised {goalOf(job.deal!.ware)} of {casesOf(shop, firm.cast)} cases.</p>}
      </section>
      <section className="card weeks-scene">
        <h2>The same morning again</h2>
        {shop === 'frank' ? <Garage problem={cast.frank} trips={trips} time={clock.time} hasSystem /> : <BikeShop searches={searches} time={clock.time} />}
        <Controls clock={clock} trips={shop === 'frank' ? trips : searches.map(({ at }) => ({ at, wait: 0 }))} next={shop === 'frank' ? undefined : 'Jump to the next search'} />
        <div>
          <Strip parts={parts} until={END} now={clock.time} />
          <StripHours />
          <Minutes parts={parts} names={shop === 'frank' ? people.dana.doing : noraDoing} until={END} />
        </div>
      </section>
      <section className="card">
        <Owner shop={shop}>{wants ? wishText[shop] : job.wish ? 'Thank you. That is all for now.' : 'Everything is quiet here.'}</Owner>
        {(wants || job.wish) && (
          <div className="stack">
            {WISHES.map((one) => (
              <Choice key={one} name={wishNames[one]} note={wishNote(one)} on={job.wish === one} disabled={!wants || !canDo(firm, { do: 'wish', shop, answer: one })} onClick={() => decideWeek({ do: 'wish', shop, answer: one })} />
            ))}
          </div>
        )}
        {wants && (
          <p className="new-word">
            <b>New word: scope creep.</b> Small wishes on top of a contract. Each one is quick to add, and somebody has to look after it every week.
          </p>
        )}
      </section>
    </div>
  );
}

/* After four weeks, and after twelve */

function End({ work, firm, onNew }: { work: WeeksWork; firm: Firm; onNew: () => void }) {
  const result = resultOf(firm);
  const story = endStory(firm, result);
  const again = (same: boolean) => () => {
    newWeeks(same);
    onNew();
  };
  const sum = (lines: readonly Line[], test: (line: Line) => boolean) => lines.filter(test).reduce((all, { amount }) => all + amount, 0);
  return (
    <div className="morning-page">
      <section className="card">
        <h2>Twelve weeks</h2>
        <div className="wide-table">
          <table className="evidence tight numbers-right weeks-bills">
            <thead>
              <tr>
                <th scope="col">Week</th>
                {SHOPS.map((shop) => <th key={shop} scope="col">{shopInfo[shop].person}</th>)}
                <th scope="col">Odd jobs</th>
                <th scope="col">Rent</th>
                <th scope="col">Bank</th>
              </tr>
            </thead>
            <tbody>
              {result.bills.map(({ week, lines, bank }) => (
                <tr key={week} className={week === WEEKS + 1 ? 'sum' : undefined}>
                  <th scope="row">{week}</th>
                  {SHOPS.map((shop) => <td key={shop}>{dollars(sum(lines, (line) => line.shop === shop))}</td>)}
                  <td>{dollars(sum(lines, ({ id }) => id === 'odd'))}</td>
                  <td>{dollars(sum(lines, ({ id }) => id === 'rent'))}</td>
                  <td className={bank < 0 ? 'below' : undefined}><b>{dollars(bank)}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>You decided until week {WEEKS}. After that, the same promises went on.</p>
        <div className="foot">
          {callers(firm).length > 0 ? (
            <p><b>And if something changes?</b> In week {WEEKS + 1} a client of yours will call.</p>
          ) : (
            <p>In week {WEEKS + 1} nobody will call you. That takes a client who pays every week, and a system that keeps its promise. The road goes on with an example.</p>
          )}
        </div>
      </section>
      <section className={`card story ${story.tone}`} role="status">
        <h2>{story.title}</h2>
        <p>{story.text}</p>
        <table className="evidence tight numbers-right">
          <thead>
            <tr>
              <th scope="col">One hour of your time</th>
              <th scope="col">brought</th>
            </tr>
          </thead>
          <tbody>
            {SHOPS.map((shop) => (
              <tr key={shop}>
                <th scope="row">{shopInfo[shop].name}</th>
                <td>{result.hourly[shop] === null ? 'No time spent' : dollars(result.hourly[shop])}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">Odd jobs</th>
              <td>${ODD_PAY}</td>
            </tr>
          </tbody>
        </table>
        <p>
          <b>New word: opportunity cost.</b> What the same hour could have brought somewhere else.
        </p>
        <p>
          <b>Think about it:</b> {story.think}
        </p>
        <p>
          Best: <b>{dollars(work.best.now ?? 0)}</b> after week {WEEKS}, <b>{dollars(work.best.later ?? 0)}</b> after week 12.
        </p>
        <NextStop after="weeks" onLeave={answerPhone} />
        <HintsUsed puzzles={['weeks']} />
        <Simplified text={weeksSimplified} />
        <div className="row">
          <button type="button" className="button pale" onClick={again(false)}>Four other weeks</button>
          <button type="button" className="button pale" onClick={again(true)}>The same ones again</button>
          <LinkButton to="#/city">Your city</LinkButton>
        </div>
      </section>
    </div>
  );
}
