import { Application, Container, Graphics } from 'pixi.js';
import type { CityDesign, Grid, Tile } from '../game/city-design';
import type { BuildingKind } from '../sim/city';
import { roadKey, type RoadPaths } from './roads';
import { buildingHeight, createBuilding, createTree, face, truckContext } from './shapes';
import { progressAt, runLength, truckAt, type RunProgress, type Trip } from './timeline';
import { fitView, project } from './view';

export interface Scene {
  readonly design: CityDesign;
  readonly paths: RoadPaths;
  readonly selectedId: string | null;
  /** The building about to be placed, and whether it can go there. */
  readonly ghost: { readonly kind: BuildingKind; readonly tile: Tile; readonly fits: boolean } | null;
  readonly showTiles: boolean;
}

interface Playback {
  readonly trips: readonly Trip[];
  readonly length: number;
  time: number;
  readonly onProgress: (progress: RunProgress) => void;
  readonly onEnd: () => void;
}

const ROAD = 0.2;
const ROAD_EDGE = 0.25;
/** Trucks this close to a building's centre are inside it. */
const INSIDE = 0.42;
const POP_SECONDS = 0.8;
const SETTLE_SECONDS = 0.6;

/** Draws the city with PixiJS. Knows nothing about React or the rules of the game. */
export class CityView {
  readonly #app: Application;
  readonly #grid: Grid;
  readonly #world = new Container();
  readonly #ground = new Graphics();
  readonly #roads = new Graphics();
  readonly #standing = new Container({ sortableChildren: true });
  readonly #pops = new Graphics();
  readonly #truckPool = new Map<number, Graphics>();
  #scene: Scene | null = null;
  #playback: Playback | null = null;
  #closed = false;
  speed = 1;

  private constructor(app: Application, grid: Grid) {
    this.#app = app;
    this.#grid = grid;
    this.#world.addChild(this.#ground, this.#roads, this.#standing, this.#pops);
    app.stage.addChild(this.#world);
    app.ticker.add(({ deltaMS }) => this.#tick(deltaMS / 1000));
  }

  static async create(host: HTMLElement, grid: Grid): Promise<CityView> {
    const app = new Application();
    await app.init({
      backgroundAlpha: 0,
      antialias: true,
      autoDensity: true,
      resolution: window.devicePixelRatio || 1,
      preference: 'webgl',
      autoStart: false,
      width: Math.max(1, host.clientWidth),
      height: Math.max(1, host.clientHeight),
    });
    app.canvas.setAttribute('aria-hidden', 'true');
    host.append(app.canvas);
    return new CityView(app, grid);
  }

  destroy(): void {
    this.#closed = true;
    this.#playback = null;
    // Truck drawings are shared and kept for the next time the map opens.
    this.#app.destroy({ removeView: true }, { children: true, context: false });
  }

  resize(width: number, height: number): void {
    if (this.#closed || width < 1 || height < 1) return;
    this.#app.renderer.resize(width, height);
    const view = fitView(width, height, this.#grid);
    this.#world.scale.set(view.scale);
    this.#world.position.set(view.left, view.top);
    this.#app.render();
  }

  show(scene: Scene): void {
    // React can still hold a closed map for one more update.
    if (this.#closed) return;
    this.#scene = scene;
    this.#drawGround(scene);
    this.#drawRoads(scene);
    this.#drawStanding(scene);
    this.#app.render();
  }

  play(
    trips: readonly Trip[],
    onProgress: (progress: RunProgress) => void,
    onEnd: () => void,
  ): void {
    this.#playback = { trips, length: runLength(trips), time: 0, onProgress, onEnd };
    this.#app.ticker.start();
  }

  /** Jumps to the end of the run. */
  finish(): void {
    if (this.#playback) this.#playback.time = this.#playback.length + SETTLE_SECONDS;
  }

  /** Ends a run without reporting it. */
  stop(): void {
    this.#playback = null;
    this.#clearRun();
  }

  #clearRun(): void {
    this.#app.ticker.stop();
    for (const truck of this.#truckPool.values()) truck.destroy({ context: false });
    this.#truckPool.clear();
    this.#pops.clear();
    this.#app.render();
  }

  #tick(seconds: number): void {
    const run = this.#playback;
    if (!run) return;
    // A tab in the background can skip many seconds. Do not jump ahead.
    run.time += Math.min(seconds, 0.1) * this.speed;
    this.#drawTrucks(run);
    this.#drawPops(run);
    run.onProgress(progressAt(run.trips, run.time));
    if (run.time >= run.length + SETTLE_SECONDS) {
      this.#playback = null;
      this.#clearRun();
      run.onEnd();
    }
  }

  #drawGround({ showTiles, selectedId, design, ghost }: Scene): void {
    const g = this.#ground.clear();
    const [right, bottom] = [this.#grid.width - 0.5, this.#grid.height - 0.5];
    const edge = 30;

    for (const [x, y] of [[-1.6, 4.2], [8.6, -0.4], [2.2, 7.4], [9, 3.4], [-2, 0.6]] as const) {
      const at = project(x, y);
      g.moveTo(at.x - 20, at.y)
        .bezierCurveTo(at.x - 10, at.y - 9, at.x - 4, at.y + 7, at.x + 6, at.y)
        .bezierCurveTo(at.x + 12, at.y - 5, at.x + 18, at.y - 1, at.x + 22, at.y + 1)
        .stroke({ width: 3, color: '#A9B9EE' });
    }

    g.poly(face([[-0.5, bottom, -44], [right, bottom, -44], [right, -0.5, -44], [right + 0.35, -0.15, -44], [right + 0.35, bottom + 0.35, -44], [-0.15, bottom + 0.35, -44]])).fill('#A3B4E6');
    g.poly(face([[-0.5, bottom, -edge], [right, bottom, -edge], [right, bottom], [-0.5, bottom]])).fill('#E9B872');
    g.poly(face([[right, -0.5, -edge], [right, bottom, -edge], [right, bottom], [right, -0.5]])).fill('#C98F4E');
    g.poly(face([[-0.5, -0.5], [right, -0.5], [right, bottom], [-0.5, bottom]])).fill('#A9E5B4');

    const tile = (x: number, y: number, size: number) =>
      face([[x - size, y - size], [x + size, y - size], [x + size, y + size], [x - size, y + size]]);

    if (showTiles) {
      const taken = new Set(design.buildings.map((b) => `${b.tile.x},${b.tile.y}`));
      for (let y = 0; y < this.#grid.height; y++) {
        for (let x = 0; x < this.#grid.width; x++) {
          if (!taken.has(`${x},${y}`)) g.poly(tile(x, y, 0.44)).fill({ color: '#FFFFFF', alpha: 0.32 });
        }
      }
    }
    const selected = design.buildings.find((b) => b.id === selectedId);
    if (selected) g.poly(tile(selected.tile.x, selected.tile.y, 0.5)).fill('#FFD02E');
    if (ghost) g.poly(tile(ghost.tile.x, ghost.tile.y, 0.48)).fill(ghost.fits ? '#FFFFFF' : '#FF9A8A');
  }

  #drawRoads({ design, paths, selectedId }: Scene): void {
    const g = this.#roads.clear();
    // All edges first, then all surfaces, so crossings join up.
    for (const [width, color] of [[ROAD_EDGE, '#FFFFFF'], [ROAD, '#4A5078']] as const) {
      for (const path of paths.values()) {
        for (let i = 1; i < path.length; i++) {
          const [a, b] = [path[i - 1]!, path[i]!];
          const [x0, x1] = [Math.min(a.x, b.x) - width, Math.max(a.x, b.x) + width];
          const [y0, y1] = [Math.min(a.y, b.y) - width, Math.max(a.y, b.y) + width];
          g.poly(face([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])).fill(color);
        }
      }
    }
    // Arrows show the way trucks drive.
    for (const road of design.roads) {
      const path = paths.get(roadKey(road)) ?? [];
      const color = road.from === selectedId ? '#FFD02E' : '#FFFFFF';
      for (let i = 1; i < path.length; i++) {
        const [a, b] = [path[i - 1]!, path[i]!];
        const [dx, dy] = [b.x - a.x, b.y - a.y];
        const [x, y] = [(a.x + b.x) / 2, (a.y + b.y) / 2];
        const arrow = face([
          [x - dx * 0.07 - dy * 0.1, y - dy * 0.07 + dx * 0.1],
          [x + dx * 0.07, y + dy * 0.07],
          [x - dx * 0.07 + dy * 0.1, y - dy * 0.07 - dx * 0.1],
        ]);
        g.moveTo(arrow[0]!.x, arrow[0]!.y)
          .lineTo(arrow[1]!.x, arrow[1]!.y)
          .lineTo(arrow[2]!.x, arrow[2]!.y)
          .stroke({ width: 4, color, cap: 'round', join: 'round' });
      }
    }
  }

  #drawStanding({ design, paths, ghost }: Scene): void {
    for (const child of this.#standing.removeChildren()) if (!this.#isTruck(child)) child.destroy();
    const place = (item: Container, { x, y }: Tile, depth = 0) => {
      const at = project(x, y);
      item.position.set(at.x, at.y);
      item.zIndex = x + y + depth;
      this.#standing.addChild(item);
    };

    for (const { kind, tile } of design.buildings) place(createBuilding(kind), tile);
    if (ghost) {
      const building = createBuilding(ghost.kind);
      building.alpha = 0.7;
      place(building, ghost.tile, 0.1);
    }

    const busy = new Set([...paths.values()].flat().map(({ x, y }) => `${x},${y}`));
    for (const { tile } of design.buildings) busy.add(`${tile.x},${tile.y}`);
    if (ghost) busy.add(`${ghost.tile.x},${ghost.tile.y}`);
    // Trees at tile corners, where they never hide a road or a building.
    for (const [x, y] of [[0, 0], [3, 0], [6, 0], [7, 1], [0, 4], [1, 5], [4, 5], [7, 5], [5, 2], [2, 3]] as const) {
      if (!busy.has(`${x},${y}`)) place(createTree(), { x: x - 0.28, y: y - 0.28 });
    }
    for (const truck of this.#truckPool.values()) this.#standing.addChild(truck);
  }

  #isTruck(child: Container): boolean {
    return [...this.#truckPool.values()].includes(child as Graphics);
  }

  #drawTrucks({ trips, time }: Playback): void {
    const buildings = this.#scene?.design.buildings ?? [];
    for (const trip of trips) {
      const at = truckAt(trip, time);
      const inside =
        !at || buildings.some(({ tile }) => Math.hypot(tile.x - at.x, tile.y - at.y) < INSIDE);
      let truck = this.#truckPool.get(trip.requestId);
      if (inside) {
        if (truck) truck.visible = false;
        continue;
      }
      const context = truckContext(trip.kind, at.dx, at.dy);
      if (!truck) {
        truck = new Graphics(context);
        this.#truckPool.set(trip.requestId, truck);
        this.#standing.addChild(truck);
      }
      truck.context = context;
      const { x, y } = project(at.x, at.y);
      truck.position.set(x, y);
      truck.zIndex = at.x + at.y;
      truck.visible = true;
    }
  }

  /** A tick or a cross rises from the building where a trip ends. */
  #drawPops({ trips, time }: Playback): void {
    const g = this.#pops.clear();
    for (const { end, lastBuildingId, result } of trips) {
      const age = (time - end) / POP_SECONDS;
      if (age < 0 || age > 1) continue;
      const building = this.#scene?.design.buildings.find((b) => b.id === lastBuildingId);
      if (!building) continue;
      const at = project(building.tile.x, building.tile.y, buildingHeight[building.kind] + 44 * age);
      const alpha = 1 - age * age;
      g.circle(at.x, at.y, 14).fill({ color: result === 'correct' ? '#17A673' : '#C93A2B', alpha });
      const mark = { width: 4, color: '#FFFFFF', alpha, cap: 'round', join: 'round' } as const;
      if (result === 'correct') {
        g.moveTo(at.x - 6, at.y).lineTo(at.x - 1, at.y + 5).lineTo(at.x + 7, at.y - 5).stroke(mark);
      } else {
        g.moveTo(at.x - 5, at.y - 5).lineTo(at.x + 5, at.y + 5).stroke(mark);
        g.moveTo(at.x + 5, at.y - 5).lineTo(at.x - 5, at.y + 5).stroke(mark);
      }
    }
  }
}
