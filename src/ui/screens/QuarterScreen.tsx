import { useState } from 'react';
import { dayTimes, placeInfo, requestStory, stopPlaces } from '../../levels/quarter';
import { MOST_WAITING, PLACES, type PlaceId } from '../../map/quarter/plan';
import { bigCity } from '../../map/quarter/quarter-view';
import { prefersReducedMotion } from '../browser';
import { Toggle } from '../parts';
import { Camera } from '../quarter/Camera';
import { useQuarter } from '../quarter/useQuarter';

const SPEEDS = [[0, 'Pause'], [1, 'Normal'], [4, 'Fast']] as const;
/** On a small screen names may cover each other. These come first, the others wait until there is room. */
const FIRST: readonly PlaceId[] = ['nora', 'home', 'frank', ...PLACES.filter((id) => !['nora', 'home', 'frank'].includes(id))];
const clock = (hour: number) => `${Math.floor(hour)}:${String(Math.floor((hour % 1) * 6) * 10).padStart(2, '0')}`;

/** The look test of the 3D city: one quarter without any rules, to see if this is where the game should go. */
export default function QuarterScreen() {
  const [picked, setPicked] = useState<PlaceId | null>(null);
  const [speed, setSpeed] = useState<number>(prefersReducedMotion() ? 0 : 1);
  const [isBig, setBig] = useState(false);
  const [cost, setCost] = useState<{ ms: number; triangles: number } | null>(null);

  const { host, labels, view, news, failed, press, isTouch, isLight, isHelped, chooseLight } = useQuarter({ first: FIRST, onPick: visit, onHome: overview });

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

        <Camera view={view} onHome={overview} />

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
                  setCost(null);
                  chooseLight(next);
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
