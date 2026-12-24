import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { dayTimes, placeInfo, requestStory, stopPlaces } from '../../levels/quarter';
import { MOST_WAITING, PLACES, type PlaceId } from '../../map/quarter/plan';
import { bigCity, QuarterView, type QuarterNews } from '../../map/quarter/quarter-view';
import { prefersReducedMotion, isTouchScreen } from '../browser';
import { LanguageSwitch, Toggle } from '../parts';

const signs = Object.fromEntries(PLACES.filter((id) => id !== 'home').map((id) => [id, placeInfo[id].name]));
const SPEEDS = [[0, 'Pause'], [1, 'Normal'], [4, 'Fast']] as const;
/** On a small screen names may cover each other. These come first, the others wait until there is room. */
const FIRST: readonly PlaceId[] = ['nora', 'home', 'frank', ...PLACES.filter((id) => !['nora', 'home', 'frank'].includes(id))];
/** Under this many pictures a second, for this many looks at the clock in a row (five a second), the picture gets simpler by itself. */
const SLOW = { frames: 24, looks: 20 } as const;
const clock = (hour: number) => `${Math.floor(hour)}:${String(Math.floor((hour % 1) * 6) * 10).padStart(2, '0')}`;

/** The look test of the 3D city: one quarter without any rules, to see if this is where the game should go. */
export default function QuarterScreen() {
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<Partial<Record<PlaceId, HTMLButtonElement | null>>>({});
  const view = useRef<QuarterView | null>(null);
  const slowLooks = useRef(0);
  const [isStill] = useState(prefersReducedMotion);
  const [isTouch] = useState(isTouchScreen);
  const [isHelped, setHelped] = useState(false);
  const [failed, setFailed] = useState(false);
  const [news, setNews] = useState<QuarterNews>({ hour: 9.4, waiting: 0, stop: null, frames: 0 });
  const [picked, setPicked] = useState<PlaceId | null>(null);
  const [speed, setSpeed] = useState<number>(isStill ? 0 : 1);
  const [isBig, setBig] = useState(false);
  const [isLight, setLight] = useState(false);
  const [cost, setCost] = useState<{ ms: number; triangles: number } | null>(null);

  useEffect(() => {
    try {
      const next = new QuarterView(host.current!, {
        signs,
        isStill,
        isTouch,
        onPick: visit,
        onNews: (next) => {
          setNews(next);
          const isSlow = next.frames > 0 && next.frames < SLOW.frames && !document.hidden;
          slowLooks.current = isSlow ? slowLooks.current + 1 : 0;
          if (slowLooks.current !== SLOW.looks) return;
          setHelped(true);
          setLight(true);
          view.current?.setLight(true);
        },
        // The names move with every picture, so they do not go through React.
        onLabels: (spots) => {
          const { clientWidth, clientHeight } = host.current!;
          const isSmall = clientWidth <= 700 || clientHeight < 440;
          const taken: { x: number; y: number; half: number }[] = [];
          for (const id of FIRST) {
            const label = labels.current[id];
            if (!label) continue;
            const { x, y, isVisible } = spots[id];
            label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
            label.style.visibility = isVisible ? 'visible' : 'hidden';
            if (!isVisible || !isSmall) {
              label.classList.remove('waits');
              continue;
            }
            const half = label.textContent!.length * 3.4 + 9;
            const waits = taken.some((one) => Math.abs(one.x - x) < one.half + half && Math.abs(one.y - y) < 26);
            label.classList.toggle('waits', waits);
            if (!waits) taken.push({ x, y, half });
          }
        },
      });
      view.current = next;
      return () => {
        view.current = null;
        next.destroy();
      };
    } catch (error) {
      console.error('The 3D city could not start', error);
      setFailed(true);
    }
  }, [isStill]);

  function visit(id: PlaceId) {
    setPicked(id);
    view.current?.visit(id);
  }
  function overview() {
    setPicked(null);
    view.current?.home();
  }
  function follow() {
    setPicked(null);
    view.current?.follow(true);
  }
  function press(event: KeyboardEvent) {
    const map = view.current;
    if (!map || event.metaKey || event.ctrlKey || event.altKey) return;
    const moves: Readonly<Record<string, () => void>> = {
      ArrowLeft: () => map.pan(-0.12, 0),
      ArrowRight: () => map.pan(0.12, 0),
      ArrowUp: () => map.pan(0, -0.12),
      ArrowDown: () => map.pan(0, 0.12),
      '+': () => map.zoom(0.85),
      '=': () => map.zoom(0.85),
      '-': () => map.zoom(1.18),
      q: () => map.rotate(-0.16),
      e: () => map.rotate(0.16),
      Home: overview,
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    move();
  }

  const isFollowing = news.stop !== null;
  return (
    <div className="day quarter">
      <header className="day-head">
        <h1>The city in 3D: a first look</h1>
        <span>
          Time <b>{clock(news.hour)}</b>
        </span>
        <span>
          Waiting at Nora’s <b>{news.waiting}</b>
        </span>
        <nav aria-label="More screens">
          <LanguageSwitch />
          <a href="#/codex">Codex</a>
          <a href="#/city">Your city</a>
        </nav>
      </header>
      <div className="quarter-stage">
        {/* The map takes the keys, and every building is also a button. */}
        <div
          className="quarter-map"
          role="group"
          tabIndex={0}
          aria-label="Map of the quarter. The arrow keys move it, plus and minus zoom, Q and E turn it."
          onKeyDown={press}
        >
          <div ref={host} className="canvas" />
          {PLACES.map((id) => (
            <button
              key={id}
              ref={(element) => {
                labels.current[id] = element;
              }}
              type="button"
              className={`map-label${id === (isFollowing ? stopPlaces[news.stop!] : picked) ? ' selected' : ''}`}
              onClick={() => visit(id)}
            >
              {placeInfo[id].name}
              {id === 'nora' && news.waiting > 0 && (
                <span className="line-size" aria-hidden="true">
                  <i style={{ width: `${(news.waiting / MOST_WAITING) * 100}%` }} />
                </span>
              )}
            </button>
          ))}
          {failed && <p className="map-error">This browser cannot draw the map. Try another one, with WebGL turned on.</p>}
        </div>

        <div className="quarter-camera" role="group" aria-label="Camera">
          <button type="button" aria-label="Zoom in" onClick={() => view.current?.zoom(0.8)}>+</button>
          <button type="button" aria-label="Zoom out" onClick={() => view.current?.zoom(1.25)}>−</button>
          <button type="button" aria-label="Turn left" onClick={() => view.current?.rotate(-0.26)}>↺</button>
          <button type="button" aria-label="Turn right" onClick={() => view.current?.rotate(0.26)}>↻</button>
          <button type="button" aria-label="See everything" onClick={overview}>⌂</button>
        </div>

        <section className="quarter-card" aria-label="What you see">
          {isFollowing ? (
            <>
              <h2>One request, step {news.stop! + 1} of {requestStory.length}</h2>
              <p aria-live="polite">{requestStory[news.stop!]}</p>
            </>
          ) : picked ? (
            <>
              <h2>{placeInfo[picked].name}</h2>
              <p>{placeInfo[picked].text}</p>
            </>
          ) : (
            <>
              <h2>Your quarter</h2>
              {isTouch ? (
                <p>One finger moves the map. Two fingers zoom and turn it. Tap a building to visit it.</p>
              ) : (
                <p>Drag to move, scroll to zoom, drag with the right button to turn. Click a building to visit it.</p>
              )}
            </>
          )}
          <div className="row">
            {isFollowing && news.stop! < requestStory.length - 1 ? (
              <button type="button" className="button pale" onClick={overview}>Stop following</button>
            ) : (
              <button type="button" className="button dark" onClick={follow}>{isFollowing ? 'Follow another one' : 'Follow one request'}</button>
            )}
            {picked && <button type="button" className="text-button" onClick={overview}>See everything</button>}
          </div>
        </section>

        <div className="quarter-tools">
          <div role="group" aria-label="Time of day">
            {dayTimes.map(({ name, hour }) => (
              <button key={name} type="button" onClick={() => view.current?.setHour(hour)}>{name}</button>
            ))}
          </div>
          <div role="group" aria-label="Speed">
            {SPEEDS.map(([value, name]) => (
              <button
                key={value}
                type="button"
                aria-pressed={speed === value}
                onClick={() => {
                  setSpeed(value);
                  view.current?.setSpeed(value);
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <details>
            <summary>Test the speed</summary>
            <div>
              <p>
                <b>{news.frames}</b> pictures a second. 60 is smooth, 30 is still fine.
              </p>
              <Toggle
                checked={isBig}
                onChange={(next) => {
                  setBig(next);
                  setCost(null);
                  view.current?.setBig(next);
                }}
              >
                Big city: {bigCity.buildings} buildings, {bigCity.movers} people and cars
              </Toggle>
              <Toggle
                checked={isLight}
                onChange={(next) => {
                  setHelped(false);
                  setLight(next);
                  setCost(null);
                  view.current?.setLight(next);
                }}
              >
                Simpler picture, for a slow computer
              </Toggle>
              {isHelped && <p>This device was slow, so the picture is simpler now.</p>}
              <button type="button" className="button pale" onClick={() => view.current && setCost({ ms: view.current.measure(), triangles: view.current.info.triangles })}>
                Measure one picture
              </button>
              {cost && <p role="status">{cost.ms.toFixed(1)} ms for one picture with {Math.round(cost.triangles / 1000)} thousand triangles. 60 a second allow 16.7 ms.</p>}
            </div>
          </details>
        </div>
        <p className="quarter-note">A test of the look. There are no rules here yet, and nothing is saved.</p>
      </div>
    </div>
  );
}
