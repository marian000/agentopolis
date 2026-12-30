import {
  CatmullRomCurve3, Color, DynamicDrawUsage, Fog, Group, IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, SphereGeometry, TubeGeometry, Vector3,
  type BufferGeometry, type Material, type WebGLRenderer,
} from 'three';
import type { HouseState } from '../../game/town';
import { cityMaterial, shared } from '../quarter/material';
import { buildingAt, Daylight, listen, moveCamera, startRenderer, type Block, type CameraSpot, type Hands } from '../quarter/rig';
import { car } from '../quarter/things';
import { Boxes } from './facade';
import { BLOCK, blockOfFirm, buildingOf, carAt, cellOf, FIELD, firstLook, lotIn, MORNING, officeOf, PITCH, ringOf, ringsFor, type Building, type Cell } from './plan';

/** A firm as the town draws it. */
export interface Place { readonly id: number; readonly state: HouseState; readonly isHall: boolean; readonly touched: boolean }
export interface TownPlan { readonly month: number; readonly standing: number; readonly places: readonly Place[]; /** The firms that are pointed out, or null for all. */ readonly shown: ReadonlySet<number> | null; /** Draw a line from the office to each of them. */ readonly linked: boolean }
export type TownSpots = ReadonlyMap<string, readonly [x: number, y: number]>;
interface Options {
  readonly isStill: boolean;
  readonly isTouch: boolean;
  readonly onMove: (spots: TownSpots, width: number, height: number) => void;
  readonly onRate: (frames: number) => void;
  readonly onPick: (id: number | null) => void;
}
type Rgb = readonly [number, number, number];
const rgb = (color: string): Rgb => new Color(color).toArray() as unknown as Rgb;
const mix = (a: Rgb, b: Rgb, part: number): Rgb => [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part, a[2] + (b[2] - a[2]) * part];
const dim = (a: Rgb, by: number): Rgb => [a[0] * by, a[1] * by, a[2] * by];

/** The rest of the town is a pale model. Only the firms that wrote to the player have a colour. */
const PALE = ['#cfcdc7', '#c4c3be', '#d8d5ce', '#b9babb'].map(rgb);
const WALLS = ['#9a5a45', '#5d6672', '#b8a07a', '#7d4a3f', '#8d9299', '#a87855', '#4f5b63', '#c2b59d'].map(rgb);
const OFFICE = rgb('#1240e0');
const PADS: Readonly<Record<HouseState, Rgb>> = { letter: rgb('#16181d'), starts: rgb('#7f98f0'), runs: rgb('#1240e0'), stopped: rgb('#f06a1c'), over: rgb('#8a8c90') };
const STREET = rgb('#9c9d9e');
const PAVEMENT = rgb('#b9b8b3');
const GREEN = rgb('#8fa27c');
const CARS = 34;
const CAR_COLORS = ['#e9e7e1', '#2b2f38', '#8c9096', '#a33b2c', '#31507a', '#d9d6cd'];
const UP = new Vector3(0, 1, 0);
const LIMITS = { near: 60, low: 0.3, high: 1.25 } as const;

/** Draws the town of the career with three.js. It knows nothing of the rules, only what it is told to show. */
export class TownView implements Hands {
  readonly #host: HTMLElement;
  readonly #options: Options;
  readonly #renderer: WebGLRenderer;
  readonly #scene = new Scene();
  readonly #fog = new Fog(0xffffff, 100, 600);
  readonly #camera = new PerspectiveCamera(FIELD, 1, 8, 2400);
  readonly #daylight = new Daylight(this.#scene);
  readonly #lines = new Group();
  readonly #pulses: { readonly curve: CatmullRomCurve3; readonly ball: Mesh }[] = [];
  readonly #stop = new AbortController();
  readonly #resize: ResizeObserver;
  readonly #sight: IntersectionObserver;
  readonly #cars: InstancedMesh;
  readonly #wanted: CameraSpot = { ...firstLook(0, 2) };
  readonly #now: CameraSpot = { ...this.#wanted };
  #boxes: Boxes | null = null;
  #trees: InstancedMesh | null = null;
  #plan: TownPlan | null = null;
  #blocks: Record<string, Block> = {};
  #rings = 5;
  #isHome = true;
  #isLight = false;
  #isSeen = true;
  #farthest = 300;
  #hour: number = MORNING;
  #wantedHour: number = MORNING;
  /** Hours still to go before the next morning. */
  #night = 0;
  #time = 0;
  #width = 1;
  #height = 1;
  #last = 0;
  #frames = 0;
  #framesFrom = 0;
  #told = '';
  readonly #matrix = new Matrix4();
  readonly #place = new Vector3();
  readonly #turned = new Quaternion();
  readonly #size = new Vector3();

  constructor(host: HTMLElement, options: Options) {
    this.#host = host;
    this.#options = options;
    this.#renderer = startRenderer(host, options.isTouch);
    this.#scene.fog = this.#fog;
    const ground = new Mesh(new PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: new Color(...STREET), roughness: 0.95 }));
    ground.receiveShadow = true;
    this.#scene.add(ground, this.#lines);
    const geometry = car().build();
    geometry.setAttribute('tint', new InstancedBufferAttribute(new Float32Array(Array.from({ length: CARS }, (_, i) => new Color(CAR_COLORS[i % CAR_COLORS.length]!).toArray()).flat()), 3));
    this.#cars = new InstancedMesh(geometry, cityMaterial(true), CARS);
    this.#cars.instanceMatrix.setUsage(DynamicDrawUsage);
    this.#cars.castShadow = true;
    this.#cars.frustumCulled = false;
    this.#scene.add(this.#cars);

    listen(this.#renderer.domElement, this.#stop.signal, this, () => this.#height, (event) => {
      const ids = Object.keys(this.#blocks);
      const picked = buildingAt(event, this.#renderer.domElement, this.#camera, ids, this.#blocks);
      this.#options.onPick(picked === null || picked === 'office' ? null : Number(picked));
    });
    this.#resize = new ResizeObserver(() => this.#fit());
    this.#resize.observe(host);
    this.#sight = new IntersectionObserver(([entry]) => { this.#isSeen = !!entry?.isIntersecting; });
    this.#sight.observe(host);
    this.#fit();
    this.#renderer.setAnimationLoop((now) => this.#tick(now));
  }

  destroy(): void {
    this.#stop.abort();
    this.#resize.disconnect();
    this.#sight.disconnect();
    this.#renderer.setAnimationLoop(null);
    this.#scene.traverse((one) => {
      if (!(one instanceof Mesh)) return;
      (one.geometry as BufferGeometry).dispose();
      (one.material as Material).dispose();
      if (one instanceof InstancedMesh) one.dispose();
    });
    this.#daylight.dispose();
    this.#renderer.dispose();
    this.#renderer.domElement.remove();
  }

  /* What it is told to show. */

  setPlan(plan: TownPlan): void {
    const before = this.#plan;
    this.#plan = plan;
    this.#build();
    this.#link();
    if (before?.month !== plan.month && this.#isHome) this.home();
    this.#told = '';
  }
  /** The hour of the day. A new month comes after a night. */
  setHour(hour: number, isNewMonth: boolean): void {
    if (this.#options.isStill) this.#hour = hour;
    else if (isNewMonth) this.#night = 24 - this.#hour + hour;
    this.#wantedHour = hour;
  }
  /** Fewer dots and no shadows, for a slow device. */
  setLight(isLight: boolean): void {
    this.#isLight = isLight;
    this.#daylight.hasShadows = !isLight;
    this.#fit();
  }

  #build(): void {
    const { month, standing, places, shown } = this.#plan!;
    const rings = ringsFor(month);
    const cells = (rings * 2 + 1) ** 2;
    if (!this.#boxes || rings !== this.#rings) {
      this.#rings = rings;
      for (const old of [this.#boxes?.mesh, this.#trees]) {
        if (!old) continue;
        this.#scene.remove(old);
        old.geometry.dispose();
        (old.material as Material).dispose();
        old.dispose();
      }
      this.#boxes = new Boxes(cells * 26 + 40);
      this.#scene.add(this.#boxes.mesh);
      this.#plant(rings);
    }
    const boxes = this.#boxes;
    boxes.clear();
    this.#blocks = {};
    const byLot = new Map(places.map((place) => [`${blockOfFirm(place.id)} ${place.id % 10}`, place]));
    for (let block = 0; block < cells; block++) {
      const cell = cellOf(block);
      const [x, z] = [cell.column * PITCH.x - BLOCK.width / 2, cell.row * PITCH.z - BLOCK.depth / 2];
      boxes.add(x, 0, z, BLOCK.width, 0.22, BLOCK.depth, PAVEMENT);
      if (block === 0) {
        boxes.add(x + 1.5, 0.22, z + 1.5, BLOCK.width - 3, 0.08, BLOCK.depth - 3, GREEN);
        boxes.add(-13, 0.3, -11, 26, 0.1, 22, PAVEMENT);
        const office = officeOf(standing);
        this.#raise(office, (shade) => (shade > 0.9 ? OFFICE : dim(rgb('#dfe3ea'), 0.6 + shade * 0.7)), 0.75, 0.55);
        this.#blocks.office = { x: -11, z: -9, width: 22, depth: 18, height: office.height };
        continue;
      }
      for (let place = 0; place < 4; place++) {
        const firm = byLot.get(`${block} ${place}`);
        const building = buildingOf(cell, place, firm ? firm.isHall : null);
        const lot = lotIn(cell, place);
        const isOut = !firm || (shown !== null && !shown.has(firm.id));
        const pale = PALE[building.seed % PALE.length]!;
        const wall = WALLS[building.seed % WALLS.length]!;
        const color = !firm || firm.state === 'over' ? pale : firm.state === 'letter' ? mix(pale, wall, 0.45) : isOut ? mix(pale, wall, 0.25) : wall;
        this.#raise(building, (shade) => dim(color, shade), firm && !isOut ? 0.62 : 0.2, firm && !isOut && firm.state !== 'over' ? 0 : 0.6);
        if (!firm) continue;
        this.#blocks[String(firm.id)] = { ...lot, height: building.height };
        if (firm.state === 'over') continue;
        // A frame on the ground around the firm says how it is, in the same colours as the names.
        const pad = isOut ? mix(PADS[firm.state], PAVEMENT, 0.75) : PADS[firm.state];
        const edge = 0.9;
        const [a, b, wide, deep] = [lot.x + 0.1, lot.z + 0.1, lot.width - 0.2, lot.depth - 0.2];
        boxes.add(a, 0.22, b, wide, 0.16, edge, pad);
        boxes.add(a, 0.22, b + deep - edge, wide, 0.16, edge, pad);
        boxes.add(a, 0.22, b, edge, 0.16, deep, pad);
        boxes.add(a + wide - edge, 0.22, b, edge, 0.16, deep, pad);
      }
    }
    boxes.show();
  }
  #raise({ parts, seed }: Building, color: (shade: number) => Rgb, lit: number, pale: number): void {
    for (const { x, y, z, width, height, depth, style, shade } of parts) this.#boxes!.add(x, y + 0.22, z, width, height, depth, color(shade), style, seed, lit, pale);
  }
  #plant(rings: number): void {
    const spots: [number, number, number][] = [];
    const near = Math.min(rings, 4);
    for (let block = 0; block < (near * 2 + 1) ** 2; block++) {
      const cell: Cell = cellOf(block);
      const count = ringOf(cell) > 2 ? 3 : 6;
      for (let i = 0; i < count; i++) for (const side of [-1, 1]) spots.push([cell.column * PITCH.x - BLOCK.width / 2 + (i + 0.5) * (BLOCK.width / count), cell.row * PITCH.z + side * (BLOCK.depth / 2 + 0.2), 0.85 + ((i * 7 + block * 3) % 5) * 0.09]);
    }
    for (const x of [-16.5, 16.5]) for (const z of [-12, -6, 0, 6, 12]) spots.push([x, z, 1.25]);
    const material = new MeshStandardMaterial({ color: '#6f8a5c', roughness: 0.95, flatShading: true });
    this.#trees = new InstancedMesh(new IcosahedronGeometry(1.5, 1).scale(1, 1.25, 1), material, spots.length);
    this.#trees.castShadow = this.#trees.receiveShadow = true;
    this.#trees.frustumCulled = false;
    spots.forEach(([x, z, size], i) => this.#put(this.#trees!, i, x, 2.6 * size, z, i, size));
    this.#scene.add(this.#trees);
  }
  #put(mesh: InstancedMesh, index: number, x: number, y: number, z: number, turn: number, size: number): void {
    this.#turned.setFromAxisAngle(UP, -turn);
    mesh.setMatrixAt(index, this.#matrix.compose(this.#place.set(x, y, z), this.#turned, this.#size.setScalar(size)));
  }
  #link(): void {
    for (const one of [...this.#lines.children]) {
      this.#lines.remove(one);
      ((one as Mesh).geometry as BufferGeometry).dispose();
      ((one as Mesh).material as Material).dispose();
    }
    this.#pulses.length = 0;
    const { linked, shown, places } = this.#plan!;
    if (!linked || !shown) return;
    const office = this.#blocks.office!;
    for (const { id, state, touched } of places) {
      const block = this.#blocks[String(id)];
      if (!block || !shown.has(id)) continue;
      const from = new Vector3(0, office.height + 1, 0);
      const to = new Vector3(block.x + block.width / 2, block.height + 1, block.z + block.depth / 2);
      const top = from.clone().lerp(to, 0.5).setY(Math.max(from.y, to.y) + 10 + from.distanceTo(to) * 0.12);
      const curve = new CatmullRomCurve3([from, from.clone().lerp(top, 0.55).setY(top.y * 0.86), top, to.clone().lerp(top, 0.55).setY(top.y * 0.86), to]);
      const color = state === 'stopped' || touched ? '#f06a1c' : '#1240e0';
      const paint = () => new MeshBasicMaterial({ color, depthTest: false, transparent: true, toneMapped: false, fog: false });
      const tube = new Mesh(new TubeGeometry(curve, 36, 0.32, 6), paint());
      const ball = new Mesh(new SphereGeometry(1.1, 12, 9), paint());
      ball.position.copy(to);
      tube.renderOrder = ball.renderOrder = 5;
      this.#lines.add(tube, ball);
      this.#pulses.push({ curve, ball });
    }
  }

  /* The camera. It never goes anywhere by itself, except when a new month needs more room. */

  visit(id: number): void {
    const block = this.#blocks[String(id)];
    if (!block) return;
    this.#isHome = false;
    Object.assign(this.#wanted, { x: block.x + block.width / 2, y: block.height * 0.4, z: block.z + block.depth / 2, distance: Math.min(this.#farthest, 125) });
  }
  home(): void {
    this.#isHome = true;
    Object.assign(this.#wanted, firstLook(this.#plan?.month ?? 0, this.#width / this.#height));
    this.#farthest = this.#wanted.distance * 1.3;
  }
  zoom(by: number): void {
    this.#wanted.distance *= by;
    this.#limit();
  }
  rotate(by: number, tilt = 0): void {
    this.#wanted.turn += by;
    this.#wanted.tilt += tilt;
    this.#limit();
  }
  pan(right: number, down: number): void {
    const { turn, distance } = this.#wanted;
    const reach = distance * 0.62;
    this.#wanted.x += (Math.cos(turn) * right + Math.sin(turn) * down * 1.5) * reach;
    this.#wanted.z += (-Math.sin(turn) * right + Math.cos(turn) * down * 1.5) * reach;
    this.#limit();
  }
  #limit(): void {
    this.#isHome = false;
    const at = this.#wanted;
    const clamp = (value: number, most: number, least = -most) => Math.max(least, Math.min(most, value));
    at.distance = clamp(at.distance, this.#farthest, LIMITS.near);
    at.tilt = clamp(at.tilt, LIMITS.high, LIMITS.low);
    at.x = clamp(at.x, (this.#rings - 3) * PITCH.x);
    at.z = clamp(at.z, (this.#rings - 3) * PITCH.z);
  }

  #fit(): void {
    this.#width = Math.max(1, this.#host.clientWidth);
    this.#height = Math.max(1, this.#host.clientHeight);
    this.#renderer.setPixelRatio(this.#isLight ? 1 : Math.min(2, window.devicePixelRatio || 1));
    this.#renderer.setSize(this.#width, this.#height);
    this.#camera.aspect = this.#width / this.#height;
    this.#camera.updateProjectionMatrix();
    if (this.#isHome) {
      this.home();
      Object.assign(this.#now, this.#wanted);
    }
    this.#draw(0);
  }
  #tick(now: number): void {
    const seconds = Math.min(0.1, (now - this.#last) / 1000);
    this.#last = now;
    if (!this.#isSeen) return;
    this.#frames++;
    if (now - this.#framesFrom > 1000) {
      this.#options.onRate(Math.round((this.#frames * 1000) / (now - this.#framesFrom)));
      this.#frames = 0;
      this.#framesFrom = now;
    }
    this.#draw(seconds);
  }
  #draw(seconds: number): void {
    const { isStill } = this.#options;
    if (!isStill) this.#time += seconds;
    if (this.#night > 0) {
      // The night takes a little over a second and never holds up a button.
      const by = Math.min(this.#night, seconds * 13);
      this.#night -= by;
      this.#hour = (this.#hour + by) % 24;
    } else this.#hour += (this.#wantedHour - this.#hour) * (isStill ? 1 : Math.min(1, seconds * 3));
    moveCamera(this.#camera, this.#now, this.#wanted, isStill ? 1 : 1 - Math.exp(-seconds * 6));
    this.#daylight.shine(this.#hour, this.#time, this.#now, 420);
    this.#fog.color.copy(shared.uHaze.value);
    this.#fog.near = this.#now.distance * 1.05;
    this.#fog.far = this.#now.distance * 1.3 + 60;
    for (let i = 0; i < CARS; i++) {
      const { x, z, turn } = carAt(i, 4, this.#time);
      this.#put(this.#cars, i, x, 0.02, z, turn, 1.1);
    }
    this.#cars.instanceMatrix.needsUpdate = true;
    this.#pulses.forEach(({ curve, ball }, i) => { if (!isStill) curve.getPointAt((this.#time * 0.28 + i * 0.13) % 1, ball.position); });
    this.#renderer.render(this.#scene, this.#camera);
    this.#tell();
  }
  #tell(): void {
    const { x, z, distance, turn, tilt } = this.#now;
    const key = [x, z, distance, turn, tilt, this.#width, this.#height].map((value) => value.toFixed(2)).join();
    if (key === this.#told) return;
    this.#told = key;
    const spots = new Map<string, readonly [number, number]>();
    for (const [id, block] of Object.entries(this.#blocks)) {
      this.#place.set(block.x + block.width / 2, block.height + 1.5, block.z + block.depth / 2).project(this.#camera);
      if (this.#place.z < 1) spots.set(id, [((this.#place.x + 1) / 2) * this.#width, ((1 - this.#place.y) / 2) * this.#height]);
    }
    this.#options.onMove(spots, this.#width, this.#height);
  }
}
