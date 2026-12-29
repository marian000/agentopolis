import { useEffect, useRef, useState } from 'react';
import { give, onTable, saveNow, skip, startAgain, tick, useTown, type Speed } from '../../game/district';
import { assetTexts, clockOf, dayName, DAYS_SHORT, dollars, simplified } from '../../levels/district';
import { DAY, dayOf, DAYS, FIRST_CITY, weekOf } from '../../sim/district-city';
import { ASSETS, isPossible, LIVING, prices, repeating, type City } from '../../sim/district';
import { newSeed, prefersReducedMotion } from '../browser';
import { Desk } from '../district/Desk';
import { Decision, Diary, Panel, type Chosen } from '../district/Panel';
import { Street } from '../district/Street';
import { Simplified } from '../live/LiveHead';

/** A step is six minutes of the city. */
const STEP = 1400;
const SPEEDS: readonly Speed[] = [1, 2, 4];

function Firm({ city }: { city: City }) {
  return (
    <details className="card">
      <summary><h2 className="small">Spend money</h2></summary>
      <p>You need {dollars(LIVING)} a week to live, whatever comes in.</p>
      <ul className="dst-assets">
        {ASSETS.map((asset) => {
          const has = city.assets.includes(asset);
          const { once, weekly } = prices[asset];
          return (
            <li key={asset}>
              <p><b>{assetTexts[asset].name}</b> {assetTexts[asset].text}</p>
              <p>{dollars(once)} now, {dollars(weekly)} every week</p>
              <button type="button" className="button pale" disabled={!has && !isPossible(city, { do: 'buy', asset })} onClick={() => give({ do: has ? 'sell' : 'buy', asset })}>{has ? 'Give it up' : asset !== 'office' && !city.assets.includes('office') ? 'Needs an office' : 'Take it'}</button>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

function Books({ city }: { city: City }) {
  if (!city.weeks.length) return null;
  return (
    <details className="card">
      <summary><h2 className="small">Your books</h2></summary>
      <div className="dst-books">
        <table>
          <thead><tr><th>Week</th><th>From clients</th><th>Ordinary work</th><th>Paid out</th><th>Clients</th><th>Your hours</th></tr></thead>
          <tbody>
            {city.weeks.slice(-12).reverse().map(({ week, fees, once, odd, paid, clients, yours }) => (
              <tr key={week}><th scope="row">{week + 1}</th><td>{dollars(fees + once)}</td><td>{dollars(odd)}</td><td>{dollars(paid)}</td><td>{clients}</td><td>{Math.round(yours / 10)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function OtherCity({ onStart }: { onStart: () => void }) {
  const [seed, setSeed] = useState<number | null>(null);
  const begin = () => {
    startAgain(seed!);
    setSeed(null);
    onStart();
  };
  return (
    <details className="card">
      <summary><h2 className="small">Another city</h2></summary>
      {seed === null ? (
        <div className="dst-controls">
          <button type="button" className="button pale" onClick={() => setSeed(newSeed())}>Draw a new city</button>
          <button type="button" className="button pale" onClick={() => setSeed(FIRST_CITY)}>The first city again</button>
        </div>
      ) : (
        <>
          <p>This city ends, and it cannot come back. Your story is not touched.</p>
          <div className="dst-controls">
            <button type="button" className="button yellow" onClick={begin}>End this one and start</button>
            <button type="button" className="button pale" onClick={() => setSeed(null)}>Keep playing here</button>
          </div>
        </>
      )}
    </details>
  );
}

/** The first district of the endless city, on a flat street. */
export function DistrictScreen() {
  const { city, found, full, answered } = useTown();
  const [speed, setSpeed] = useState<Speed>(1);
  // Whoever comes back finds the city as it was, and starts the clock.
  const [paused, setPaused] = useState(city.t > 0);
  const [chosen, setChosen] = useState<Chosen | null>(null);
  const side = useRef<HTMLDivElement>(null);
  const table = onTable(city, answered);
  const news = table[0];
  const runs = !paused && !news;

  useEffect(() => {
    if (!runs) return;
    const clock = setInterval(() => {
      if (!document.hidden) tick();
    }, STEP / speed);
    return () => clearInterval(clock);
  }, [runs, speed]);
  useEffect(() => {
    const leave = () => saveNow();
    window.addEventListener('pagehide', leave);
    return () => {
      window.removeEventListener('pagehide', leave);
      leave();
    };
  }, []);
  // On a narrow screen the panel stands under the street, so go there.
  const choose = (next: Chosen) => {
    setChosen(next);
    if (window.innerWidth < 1000) requestAnimationFrame(() => side.current?.querySelector('.dst-panel')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' }));
  };

  const today = dayOf(city.t) % DAYS;
  const income = Math.round(repeating(city));
  return (
    <div className="day district-city">
      <header className="day-head">
        <h1>Your district</h1>
        <span className="dst-clock">{dayName(city.t)}, <b>{clockOf(city.t)}</b></span>
        <span className="dst-week">
          <span>Week {weekOf(city.t) + 1}</span>
          <span className="dst-days" aria-hidden="true">
            {DAYS_SHORT.map((day, i) => <i key={day} title={day}><i style={{ width: `${i < today ? 100 : i > today ? 0 : ((city.t % DAY) / DAY) * 100}%` }} /></i>)}
          </span>
        </span>
        <span>Money <b>{dollars(city.bank)}</b></span>
        <span>Steady income <b>{dollars(income)}</b></span>
        <nav aria-label="The clock">
          <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Start the clock' : 'Pause'}</button>
          {SPEEDS.map((one) => <button key={one} type="button" aria-label={`Speed ${one}`} aria-current={speed === one || undefined} onClick={() => setSpeed(one)}>×{one}</button>)}
          <button type="button" disabled={!!news} onClick={skip}>Next event</button>
        </nav>
      </header>
      {(found === 'outdated' || found === 'damaged' || full) && (
        <p className="dst-warning" role="alert">
          {full ? 'Your browser has no room to save this city. When you close the page, it is lost.' : found === 'outdated' ? 'Your last city was made with older rules and cannot go on. It is put aside, and this is a new one.' : 'Your last city could not be read. It is put aside, and this is a new one.'}
        </p>
      )}
      <div className="dst-main">
        <div className="dst-left">
          <Street city={city} picked={chosen && chosen.what !== 'case' ? chosen : null} onPick={choose} moving={runs && !prefersReducedMotion() ? STEP / speed : 0} />
          <Desk city={city} />
          <Firm city={city} />
          <Books city={city} />
          <OtherCity onStart={() => { setChosen(null); setPaused(false); }} />
        </div>
        <div className="dst-side" ref={side}>
          {news && <Decision key={`${news.t} ${news.what} ${news.shop}`} city={city} news={news} more={table.length - 1} onChoose={choose} />}
          {chosen && <Panel city={city} chosen={chosen} onChoose={choose} />}
          <Diary city={city} onChoose={choose} />
          <div className="card"><Simplified text={simplified} /></div>
        </div>
      </div>
    </div>
  );
}
