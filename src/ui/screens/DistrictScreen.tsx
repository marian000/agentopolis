import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { SCENES, type SceneId } from '../../game/district-scenes';
import { allCities, give, goTo, leaveScene, onTable, openScene, saveNow, skip, startAgain, tick, useTown, type Place, type Speed } from '../../game/district';
import { DISTRICT_HINTS, habitsOf, momentOf } from '../../game/district-help';
import { forgetHints } from '../../game/store';
import { assetTexts, clockOf, dayName, DAYS_SHORT, dollars, sceneTexts, simplified } from '../../levels/district';
import { sightOf } from '../../game/street';
import { trucksAt } from '../../map/district-street';
import type { StreetView } from '../../map/district/street-view';
import { DAY, dayOf, DAYS, FIRST_CITY, weekOf, type SourceId } from '../../sim/district-city';
import { ASSETS, isPossible, LIVING, prices, repeating, type City } from '../../sim/district';
import { newSeed, prefersReducedMotion } from '../browser';
import { CityLine } from '../district/CityLine';
import { Desk } from '../district/Desk';
import { Decision, Diary, Panel, type Chosen } from '../district/Panel';
import { Street, type Pick } from '../district/Street';
import { StreetFoot } from '../district/StreetFoot';
import { Help } from '../help/Help';
import { Simplified } from '../live/LiveHead';

const Street3D = lazy(() => import('../district/Street3D'));

/** Which map the player chose. It has nothing to do with the city, so it is kept apart. */
const MAP = 'agentopolis-street';
type MapKind = '3d' | 'flat';
const savedMap = (): MapKind => {
  try {
    return localStorage.getItem(MAP) === 'flat' ? 'flat' : '3d';
  } catch {
    return '3d';
  }
};

/** A step is six minutes of the city. */
const STEP = 1400;
const SPEEDS: readonly Speed[] = [1, 2, 4];

/** A short turn between two days. There is no night to wait through. */
function NewDay({ t }: { t: number }) {
  const [first] = useState(() => dayOf(t));
  const day = dayOf(t);
  // The clock above says the same, so a screen reader need not hear it twice.
  return day === first ? null : <p key={day} className="st-day" aria-hidden="true"><span>{dayName(t)}</span></p>;
}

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

function Cities({ place, onStart, onArrive }: { place: Place; onStart: () => void; onArrive: () => void }) {
  const [seed, setSeed] = useState<number | null>(null);
  const [cities, setCities] = useState<ReturnType<typeof allCities>>([]);
  const begin = () => {
    startAgain(seed!);
    setSeed(null);
    onStart();
  };
  return (
    <details className="card" onToggle={(event) => { if (event.currentTarget.open) { saveNow(); setCities(allCities()); } }}>
      <summary><h2 className="small">Your cities</h2></summary>
      <p>There is room for three. Each has its own money and clients, and waits while you are in another one.</p>
      <ul className="dst-assets">
        {cities.map(({ place: one, loaded }) => (
          <li key={one}>
            <p><b>City {one}</b> {loaded.what === 'city' ? <CityLine city={loaded.city} /> : loaded.what === 'none' ? 'Empty' : 'It cannot go on with the rules of today.'}</p>
            {one === place ? <p>You are here</p> : (
              <button type="button" className="button pale" onClick={() => goTo(one, newSeed()) && onArrive()}>{loaded.what === 'city' ? 'Go there' : 'Start a new city'}</button>
            )}
          </li>
        ))}
      </ul>
      {seed === null ? (
        <>
          <p>Or start again in this place:</p>
          <div className="dst-controls">
            <button type="button" className="button pale" onClick={() => setSeed(newSeed())}>Draw a new city</button>
            <button type="button" className="button pale" onClick={() => setSeed(FIRST_CITY)}>The first city again</button>
          </div>
        </>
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

function Moments({ onOpen }: { onOpen: (scene: SceneId) => void }) {
  return (
    <details className="card">
      <summary><h2 className="small">Three moments to look at</h2></summary>
      <p>See how the street looks on different days. Your own city is saved and waits for you.</p>
      <div className="dst-controls">{SCENES.map((scene) => <button key={scene} type="button" className="button pale" onClick={() => onOpen(scene)}>{sceneTexts[scene]}</button>)}</div>
    </details>
  );
}

/** The first district of the endless city. The map is in 3D, or simple; everything else is the same. */
export function DistrictScreen() {
  const { city, place, found, full, answered, scene } = useTown();
  const [speed, setSpeed] = useState<Speed>(1);
  // Whoever comes back finds the city as it was, and starts the clock.
  const [paused, setPaused] = useState(city.t > 0);
  // Whoever has played here before knows the screen, and can still ask for the tour.
  const [isNew] = useState(city.t === 0);
  const [isReading, setReading] = useState(false);
  const read = useCallback((next: boolean) => setReading(next), []);
  const moment = momentOf(city);
  const [chosen, setChosen] = useState<Chosen | null>(null);
  /** The supplier whose lines stay on the map, also when a shop is chosen after it. */
  const [followed, setFollowed] = useState<SourceId | null>(null);
  const [map, setMap] = useState<MapKind>(savedMap);
  const [trouble, setTrouble] = useState<'failed' | 'slow' | null>(null);
  const side = useRef<HTMLDivElement>(null);
  const street = useRef<HTMLElement>(null);
  const view = useRef<StreetView | null>(null);
  const table = onTable(city, answered);
  const news = table[0];
  const runs = !paused && !news && !isReading;

  useEffect(() => {
    if (!runs) return;
    const clock = setInterval(() => {
      if (!document.hidden) tick();
    }, STEP / speed);
    return () => clearInterval(clock);
  }, [runs, speed]);
  // Another trouble starts with its own three hints, and so does another city.
  useEffect(() => {
    if (!scene) forgetHints(...DISTRICT_HINTS.filter((one) => one !== moment));
  }, [moment, scene]);
  useEffect(() => {
    const leave = () => saveNow();
    window.addEventListener('pagehide', leave);
    return () => {
      window.removeEventListener('pagehide', leave);
      leave();
      leaveScene();
    };
  }, []);
  // On a narrow screen the map, the decision and the panel stand under each other.
  const scrollTo = (element: Element | null | undefined) => element?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  const showPanel = () => scrollTo(side.current?.querySelector('.dst-panel'));
  /** On the map one stays at the map, or the lines would be out of sight. */
  const pick = (next: Pick) => {
    setChosen(next);
    if (next.what === 'source') setFollowed(next.source);
  };
  const choose = (next: Chosen) => {
    if (next.what === 'case') setChosen(next);
    else pick(next);
    if (window.innerWidth < 1000) requestAnimationFrame(() => (next.what === 'source' ? scrollTo(street.current) : showPanel()));
  };
  const chooseMap = (next: MapKind) => {
    setMap(next);
    setTrouble(null);
    try {
      localStorage.setItem(MAP, next);
    } catch {
      // Without storage the choice only lasts until the page closes.
    }
  };
  const start = () => {
    forgetHints(...DISTRICT_HINTS);
    clear();
  };
  const clear = () => {
    setChosen(null);
    setFollowed(null);
  };
  const picked = chosen && chosen.what !== 'case' ? chosen : null;
  const sight = sightOf(city, followed);
  const twins = picked?.what === 'shop' ? sight.twins.find((shops) => shops.includes(picked.shop)) : undefined;
  const shared = { now: city.t, sight, twins, picked, onPick: pick };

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
        <nav aria-label="The clock" data-tour="clock">
          <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Start the clock' : 'Pause'}</button>
          {SPEEDS.map((one) => <button key={one} type="button" aria-label={`Speed ${one}`} aria-current={speed === one || undefined} onClick={() => setSpeed(one)}>×{one}</button>)}
          <button type="button" disabled={!!news || isReading} onClick={skip}>Next event</button>
        </nav>
      </header>
      {!scene && <Help tour="district" puzzle={moment} picked={habitsOf(city)} mayStart={isNew} onReading={read} signals={{ answered: answered.at(-1) }} />}
      {(found === 'outdated' || found === 'damaged' || full) && (
        <p className="dst-warning" role="alert">
          {full ? 'Your browser has no room to save this city. When you close the page, it is lost.' : found === 'outdated' ? 'Your last city was made with older rules and cannot go on. It is put aside, and this is a new one.' : 'Your last city could not be read. It is put aside, and this is a new one.'}
        </p>
      )}
      {scene && (
        <div className="dst-warning st-moment">
          <p>This is a ready moment, not your city. Nothing here is saved.</p>
          <button type="button" className="text-button" onClick={() => { leaveScene(); clear(); setPaused(true); }}>Back to my city</button>
        </div>
      )}
      <div className="dst-main">
        <div className="dst-left">
          <section className="dst-street" aria-label="The street" data-tour="street" ref={street}>
            {map === '3d' ? (
              <Suspense fallback={<div className="st-map"><p className="st-wait">The street is being built…</p></div>}>
                <Street3D {...shared} view={view} step={STEP / speed} onFail={() => { setMap('flat'); setTrouble('failed'); }} onSlow={() => setTrouble('slow')} />
              </Suspense>
            ) : <Street {...shared} trucks={trucksAt(city.t, sight.trips)} moving={runs && !prefersReducedMotion() ? STEP / speed : 0} />}
            <NewDay key={`${city.seed} ${scene}`} t={city.t} />
            {trouble && <p className="st-trouble" role="status">{trouble === 'failed' ? 'This device cannot draw the street in 3D, so here is the simple map. Everything else is the same.' : 'This device draws the 3D street slowly. The simple map shows the same.'}</p>}
            <StreetFoot {...shared} is3D={map === '3d'} onVisit={(shop) => view.current?.visit(shop)} onPanel={showPanel} onHide={() => setFollowed(null)} onSwitch={() => chooseMap(map === '3d' ? 'flat' : '3d')} />
          </section>
          <Desk city={city} />
          <Firm city={city} />
          <Books city={city} />
          <Moments onOpen={(next) => { openScene(next); clear(); setPaused(true); }} />
          {!scene && <Cities key={place} place={place} onStart={() => { start(); setPaused(false); }} onArrive={() => { start(); setPaused(useTown.getState().city.t > 0); window.scrollTo(0, 0); }} />}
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
