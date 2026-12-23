import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cityAsCode } from '../../game/city-as-code';
import {
  hasRoad,
  moveBuilding,
  placeBuilding,
  removeBuilding,
  suggestTile,
  toggleRoad,
  type Change,
  type CityDesign,
  type Tile,
} from '../../game/city-design';
import { advise, refusalText } from '../../game/hints';
import { emptyCity, passLevel, updateGame, useGame } from '../../game/store';
import { buildingInfo } from '../../levels/buildings';
import { level2 } from '../../levels/level-2';
import type { CityView } from '../../map/city-view';
import { routeRoads } from '../../map/roads';
import { buildTrips, type RunProgress } from '../../map/timeline';
import type { BuildingKind } from '../../sim/city';
import { createRequests, simulate } from '../../sim/simulation';
import { newSeed, prefersReducedMotion } from '../browser';
import { CityMap } from '../CityMap';
import { credits, percent } from '../format';
import { LinkButton, Meter } from '../parts';

const { grid, goal, limits } = level2;
const palette: readonly BuildingKind[] = ['small-model', 'large-model', 'router', 'system-prompt'];
const requestCount = level2.requests.easy + level2.requests.hard;
const noProgress: RunProgress = { done: 0, correct: 0, lost: 0, cost: 0 };

/** What the next click on the map does. */
type Mode =
  | { readonly type: 'idle' }
  | { readonly type: 'selected'; readonly id: string }
  | { readonly type: 'placing'; readonly kind: BuildingKind }
  | { readonly type: 'moving'; readonly id: string };

const idle: Mode = { type: 'idle' };

interface Run {
  readonly design: CityDesign;
  readonly progress: RunProgress;
  readonly finished: boolean;
}

export default function RouterLevel() {
  const design = useGame((game) => game.design);
  const passed = useGame((game) => game.passed.includes(2));
  const hasRun = useGame((game) => game.lastRun !== null);
  const [mode, setMode] = useState<Mode>(idle);
  const [message, setMessage] = useState<string | null>(null);
  const [hover, setHover] = useState<Tile | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [fast, setFast] = useState(false);
  const cityView = useRef<CityView | null>(null);
  const setCityView = useCallback((view: CityView | null) => {
    cityView.current = view;
  }, []);

  const advice = useMemo(() => advise(design, level2), [design]);
  const paths = useMemo(() => routeRoads(design, grid) ?? new Map(), [design]);
  const code = useMemo(() => cityAsCode(design), [design]);

  // A result only counts for the city it was run on.
  const current = run?.design === design ? run : null;
  const running = current !== null && !current.finished;
  const kindOf = (id: string) => design.buildings.find((b) => b.id === id)?.kind;
  const nameOf = (id: string) => {
    const kind = kindOf(id);
    return kind ? buildingInfo[kind].name : id;
  };

  useEffect(() => {
    const cancel = (event: KeyboardEvent) => event.key === 'Escape' && setMode(idle);
    window.addEventListener('keydown', cancel);
    return () => window.removeEventListener('keydown', cancel);
  }, []);

  function tryChange(change: Change, success: string | null = null): boolean {
    if ('refused' in change) {
      setMessage(refusalText[change.refused]);
      return false;
    }
    updateGame({ design: change.design });
    setMessage(success);
    setMode(idle);
    setHover(null);
    return true;
  }

  function pickCard(kind: BuildingKind) {
    setMessage(null);
    const existing = design.buildings.filter((b) => b.kind === kind);
    if (existing.length >= limits[kind]) setMode({ type: 'selected', id: existing[0]!.id });
    else setMode({ type: 'placing', kind });
  }

  function pickTile(tile: Tile) {
    if (mode.type === 'placing') tryChange(placeBuilding(design, mode.kind, tile, grid));
    else if (mode.type === 'moving') tryChange(moveBuilding(design, mode.id, tile, grid));
    else {
      setMode(idle);
      setMessage(null);
    }
  }

  function pickBuilding(id: string) {
    if (mode.type !== 'selected') {
      if (kindOf(id) === 'client') return setMessage(refusalText['road-from-client']);
      setMessage(null);
      return setMode({ type: 'selected', id });
    }
    if (mode.id === id) return setMode(idle);
    const removed = hasRoad(design, mode.id, id);
    tryChange(toggleRoad(design, mode.id, id, grid), removed ? 'Road removed.' : null);
  }

  function start() {
    const seed = newSeed();
    const requests = createRequests(level2.requests, seed);
    const trips = buildTrips(requests, simulate(design, requests, seed), paths);
    setMode(idle);
    setMessage(null);
    setRun({ design, progress: noProgress, finished: false });

    const report = (progress: RunProgress) =>
      setRun((now) =>
        now && now.progress.done === progress.done ? now : { design, progress, finished: false },
      );
    const end = () => {
      setRun((now) => now && { ...now, finished: true });
      updateGame({ lastRun: { design, seed } });
      if (advice.passes) passLevel(2);
    };
    const view = cityView.current;
    if (!view) return setRun(null);
    view.speed = fast ? 3 : 1;
    view.play(trips, report, end);
    if (prefersReducedMotion()) view.finish();
  }

  const isEmpty = design.buildings.length === emptyCity.buildings.length;
  const { score, passes, canRun, hint } = advice;
  const placing = mode.type === 'placing' || mode.type === 'moving';
  const movingKind = mode.type === 'moving' ? kindOf(mode.id) : undefined;
  const ghostKind = mode.type === 'placing' ? mode.kind : movingKind;
  const ghostChange =
    hover &&
    (mode.type === 'placing'
      ? placeBuilding(design, mode.kind, hover, grid)
      : mode.type === 'moving'
        ? moveBuilding(design, mode.id, hover, grid)
        : null);
  const hoverOnMap = hover && hover.x >= 0 && hover.y >= 0 && hover.x < grid.width && hover.y < grid.height;
  const ghostFits = ghostChange ? 'design' in ghostChange : false;
  const ghost = useMemo(
    () => (hover && hoverOnMap && ghostKind ? { kind: ghostKind, tile: hover, fits: ghostFits } : null),
    [hover?.x, hover?.y, hoverOnMap, ghostKind, ghostFits],
  );

  const title = running ? 'Running' : current?.finished ? (passes ? 'Level passed' : 'Try again') : 'Estimate';

  return (
    <div className="screen on-blue level">
      <header className="level-head">
        <a className="logo" href="#/city">Agentopolis</a>
        <h1>Level 2: pick the right model for {requestCount} requests</h1>
        <nav>
          <span>
            Budget <b>{goal.maxCost} credits</b>
          </span>
          <a href="#/client">Client brief</a>
          <a href="#/codex">Codex</a>
        </nav>
      </header>

      <div className="level-body">
        <section className="map-area" aria-label="City builder">
          <div className="toolbar">{toolbar()}</div>
          <CityMap
            design={design}
            grid={grid}
            scene={{ paths, selectedId: mode.type === 'selected' ? mode.id : null, ghost, showTiles: placing }}
            disabled={running}
            onReady={setCityView}
            onBuilding={pickBuilding}
            onTile={pickTile}
            onHover={setHover}
          />
          <ul className="palette" aria-label="Buildings">
            {palette.map((kind) => {
              const info = buildingInfo[kind];
              const onMap = design.buildings.filter((b) => b.kind === kind).length >= limits[kind];
              const active = mode.type === 'placing' && mode.kind === kind;
              return (
                <li key={kind}>
                  <button
                    type="button"
                    className={`${kind}${onMap ? ' on-map' : ''}${active ? ' active' : ''}`}
                    disabled={running}
                    aria-pressed={active}
                    onClick={() => pickCard(kind)}
                  >
                    <b>{info.name}</b>
                    <span>{info.nickname}</span>
                    <span>{info.explanation}</span>
                    <strong>
                      {onMap ? 'On the map' : 'Add'} · {info.price}
                    </strong>
                  </button>
                </li>
              );
            })}
          </ul>
          <small>Yellow trucks: easy requests. Red trucks: hard ones. All numbers are made up for the game.</small>
        </section>

        <aside className="card panel">
          <h2>{title}</h2>
          <Meter
            label="Average accuracy"
            value={score ? percent(score.accuracy) : '–'}
            fill={score?.accuracy ?? 0}
            goal={goal.minAccuracy}
            good={(score?.accuracy ?? 0) >= goal.minAccuracy}
            goalText={`Goal: at least ${goal.minAccuracy * 100}% correct answers`}
          />
          <Meter
            label="Cost"
            value={score ? String(Number(score.cost.toFixed(1))) : '–'}
            fill={(score?.cost ?? 0) / 1000}
            goal={goal.maxCost / 1000}
            good={(score?.cost ?? 0) <= goal.maxCost}
            goalText={`Limit: ${goal.maxCost} credits`}
          />

          {current && (
            <div className="this-run">
              <div>
                <span>{running ? 'Requests done' : 'This run'}</span>
                <b>
                  {running
                    ? `${current.progress.done} of ${requestCount}`
                    : `${current.progress.correct} of ${requestCount} correct`}
                </b>
              </div>
              <progress max={requestCount} value={current.progress.done} aria-label="Requests done" />
              <small>
                {running
                  ? `${current.progress.correct} correct, ${credits(current.progress.cost)} so far`
                  : 'One run is partly luck. The average of many runs decides if you pass.'}
              </small>
            </div>
          )}

          <p className={`hint ${passes ? 'good' : ''}`} role="status">
            {current?.finished && passes
              ? 'You did it! Easy requests stayed cheap and hard ones reached the smarter model.'
              : running
                ? 'Requests are moving. Watch where the red ones go.'
                : hint}
          </p>

          <div className="code">
            <h3>Your city as code</h3>
            <pre tabIndex={0}>{code}</pre>
          </div>

          <div className="stack bottom">
            {running ? (
              <div className="row">
                <button
                  type="button"
                  className="button pale"
                  aria-pressed={fast}
                  onClick={() => {
                    setFast(!fast);
                    if (cityView.current) cityView.current.speed = fast ? 1 : 3;
                  }}
                >
                  {fast ? 'Normal speed' : 'Faster'}
                </button>
                <button type="button" className="button yellow" onClick={() => cityView.current?.finish()}>
                  Skip to the end
                </button>
              </div>
            ) : (
              <div className="row">
                {current?.finished && passes && <LinkButton to="#/report/2">See report</LinkButton>}
                <button
                  type="button"
                  className={current?.finished && passes ? 'button pale' : 'button yellow'}
                  disabled={!canRun}
                  onClick={start}
                >
                  {current?.finished ? 'Run again' : 'Run simulation'}
                </button>
              </div>
            )}
            {!running && (
              <div className="row links">
                {hasRun && <a href="#/trace">Trace one request</a>}
                {passed && !(current?.finished && passes) && <a href="#/report/2">Report</a>}
                <a href="#/level/1">Inside the LLM</a>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );

  /** What the next click does, and the buttons that go with it. */
  function toolbar() {
    if (running) return null;
    if (placing) {
      const name = ghostKind ? buildingInfo[ghostKind].name : '';
      return (
        <>
          <p role="status">{message ?? `Click a free spot for “${name}”.`}</p>
          {mode.type === 'placing' && (
            <button
              type="button"
              onClick={() => {
                const tile = suggestTile(design, grid);
                if (tile) pickTile(tile);
              }}
            >
              Place it for me
            </button>
          )}
          <button type="button" onClick={() => setMode(idle)}>
            Cancel
          </button>
        </>
      );
    }
    if (mode.type === 'selected') {
      const kind = kindOf(mode.id);
      const roads = design.roads.filter((road) => road.from === mode.id);
      const movable = kind !== 'requests' && kind !== 'client';
      return (
        <>
          <p role="status">{message ?? `“${nameOf(mode.id)}”: click where its trucks should go next.`}</p>
          {roads.map(({ to }) => (
            <button key={to} type="button" onClick={() => pickBuilding(to)}>
              Remove road to {nameOf(to)}
            </button>
          ))}
          {movable && (
            <>
              <button
                type="button"
                onClick={() => {
                  setMessage(null);
                  setMode({ type: 'moving', id: mode.id });
                }}
              >
                Move
              </button>
              <button
                type="button"
                onClick={() => {
                  updateGame({ design: removeBuilding(design, mode.id) });
                  setMode(idle);
                }}
              >
                Remove building
              </button>
            </>
          )}
          <button type="button" onClick={() => setMode(idle)}>
            Cancel
          </button>
        </>
      );
    }
    return (
      <>
        <p role="status">
          {message ?? (isEmpty ? 'Pick a building below the map.' : 'Click a building to start a road from it.')}
        </p>
        {!isEmpty && (
          <button type="button" onClick={() => tryChange({ design: emptyCity })}>
            Clear the map
          </button>
        )}
      </>
    );
  }
}
