import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, DynamicDrawUsage, HemisphereLight, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh,
  MeshStandardMaterial, NeutralToneMapping, BasicShadowMap, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, Raycaster, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, Box3, type Material,
} from 'three';
import { guestSpot, MOST_GUESTS, truckAt, type Waiter } from '../phones';
import { boats, cypresses, guests, lampposts, parkedBikes, quarter, trees, type Planted } from './ground';
import { DOOR, GARAGE_DOORS } from './houses';
import { lightAt } from './light';
import { cityMaterial, glowMaterial, shared, waterMaterial } from './material';
import { Mesher, PLANKS, type Vec } from './mesher';
import {
  carAt, CARS, doorAt, hourAt, ISLAND, MOST_WAITING, PLACES, places, REQUEST_STOPS, requestAt, timeAt, waiterAt, waitingAt, walkerAt, WALKERS, type Mover, type PlaceId,
} from './plan';
import { bike, boat, bus, car, cyclist, cypress, lamppost, letter, person, tree, van } from './things';

/** What the panels next to the map show. */
export interface QuarterNews {
  readonly hour: number;
  readonly waiting: number;
  /** The stop of the request the player follows, or null. */
  readonly stop: number | null;
  readonly frames: number;
}
export interface LabelSpot {
  readonly x: number;
  readonly y: number;
  readonly isVisible: boolean;
}
/** A Friday with work on it. The clock then shows the time of the job, while people and cars go on moving. */
export interface Work {
  readonly hour: number;
  readonly waiters: readonly Waiter[];
  readonly isTruckGone: boolean;
}
interface Options {
  readonly signs: Readonly<Partial<Record<PlaceId, string>>>;
  /** With work, the whole view shows the street in front of the three clients. */
  readonly work?: Work;
  readonly isStill: boolean;
  /** Drawn on a phone: lighter shadows. */
  readonly isTouch: boolean;
  readonly onLabels: (spots: Readonly<Record<PlaceId, LabelSpot>>) => void;
  readonly onNews: (news: QuarterNews) => void;
  readonly onPick: (id: PlaceId) => void;
}

/** The test with a big city: 25 quarters with canals between them. */
const COPIES = 25;
const SPACING = { x: ISLAND.east - ISLAND.west + 9, z: ISLAND.south - ISLAND.north + 9 } as const;
export const bigCity = { buildings: COPIES * PLACES.length, movers: COPIES * (WALKERS + CARS) } as const;

const COATS = ['#e8573f', '#2b50f2', '#ffd02e', '#17a673', '#f7efe2', '#7a4bd6', '#ff9ac0', '#3a3f63', '#46b3c9', '#f08a3c'];
const WAITER_COLORS: Readonly<Record<Waiter, string>> = { unknown: '#5f79c9', model: '#ffffff', desk: '#7a4bd6' };
/** Which vehicle each of the cars is, and its colour. */
const VEHICLES = [
  ['car', '#e8573f'], ['van', '#f7efe2'], ['cyclist', '#2b50f2'], ['car', '#46b3c9'], ['bus', '#ffd02e'], ['car', '#f7efe2'],
  ['cyclist', '#17a673'], ['van', '#2b50f2'], ['car', '#3a3f63'], ['cyclist', '#ff9ac0'], ['car', '#17a673'],
] as const;
type Vehicle = (typeof VEHICLES)[number][0];

const LIMITS = { near: 26, far: 150, low: 0.42, high: 1.12, turn: 1.05 } as const;
const START = { x: -5, y: 2.5, z: -4, distance: 110, turn: 0.42, tilt: 0.62 } as const;
const STREET = { x: -3.2, y: 6.6, z: 2, distance: 70, turn: 0.2, tilt: 0.56 } as const;
const UP = new Vector3(0, 1, 0);

/** Draws the quarter with three.js. Knows nothing about React or the rules of the game. */
export class QuarterView {
  readonly #host: HTMLElement;
  readonly #options: Options;
  readonly #renderer: WebGLRenderer;
  readonly #scene = new Scene();
  readonly #camera = new PerspectiveCamera(26, 1, 4, 700);
  readonly #sun = new DirectionalLight();
  readonly #sky = new HemisphereLight();
  readonly #solid = cityMaterial();
  readonly #tinted = cityMaterial(true);
  readonly #signMaterial: MeshStandardMaterial;
  readonly #copies: Vector3[] = [];
  readonly #still: InstancedMesh[] = [];
  readonly #people: InstancedMesh;
  readonly #vehicles: Record<Vehicle, InstancedMesh>;
  readonly #beams: InstancedMesh;
  readonly #doors: InstancedMesh;
  readonly #line: InstancedMesh | null = null;
  readonly #truck: InstancedMesh | null = null;
  readonly #boats: InstancedMesh;
  readonly #letter: Mesh;
  readonly #letterGlow: InstancedMesh;
  readonly #water: Mesh;
  readonly #resize: ResizeObserver;
  readonly #stop = new AbortController();
  readonly #matrix = new Matrix4();
  readonly #place = new Vector3();
  readonly #turned = new Quaternion();
  readonly #size = new Vector3();

  /** Where the camera wants to be, and where it is now. */
  readonly #wanted: { x: number; y: number; z: number; distance: number; turn: number; tilt: number } = { ...START };
  readonly #now: { x: number; y: number; z: number; distance: number; turn: number; tilt: number } = { ...START };
  #time = timeAt(9.4);
  #speed = 1;
  #request: number | null = null;
  #work: Work | null = null;
  /** Seconds since Nora's truck began to leave. */
  #left = 0;
  /** Showing the whole quarter: then a turned phone gets a new view that fits. */
  #isHome = true;
  #isBig = false;
  #isLight = false;
  #width = 1;
  #height = 1;
  #last = 0;
  #frames = 0;
  #framesFrom = 0;
  #newsAt = 0;
  #rate = 0;

  constructor(host: HTMLElement, options: Options) {
    this.#host = host;
    this.#options = options;
    this.#speed = options.isStill ? 0 : 1;
    const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.#renderer = renderer;
    renderer.toneMapping = NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    // A phone gets one look at the shadow for each dot, not five. It is lighter, and the soft kind
    // leaves the whole city in the shade where the graphics cannot compare depths, as in the iOS Simulator.
    renderer.shadowMap.type = options.isTouch ? BasicShadowMap : PCFShadowMap;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.append(renderer.domElement);

    this.#scene.background = shared.uHaze.value;
    this.#sun.castShadow = true;
    this.#sun.shadow.mapSize.set(2048, 2048);
    this.#sun.shadow.bias = -0.0004;
    this.#sun.shadow.normalBias = 0.06;
    this.#scene.add(this.#sun, this.#sun.target, this.#sky);

    // The first quarter is the real one. The others are only for the test with a big city.
    for (let row = 0; row < 5; row++) for (const column of [0, 1, -1, 2, -2]) this.#copies.push(new Vector3(column * SPACING.x, 0, -row * SPACING.z));

    const ground = quarter();
    this.#fixed(ground.build(), this.#solid, [{ x: 0, z: 0, size: 1, turn: 0 }]);
    // With work on it, no tree may hide the line in front of the hotel.
    this.#fixed(tree().build(), this.#solid, options.work ? trees.filter(({ x, z }) => z < 14 || x < -20 || x > 14) : trees);
    this.#fixed(cypress().build(), this.#solid, cypresses);
    this.#fixed(lamppost().build(), this.#solid, lampposts.map(([x, z]) => ({ x, z, size: 1, turn: 0 })));
    const bikes = this.#fixed(bike().build(), this.#tinted, parkedBikes.map(({ x, z, turn }) => ({ x, z, size: 1, turn })));
    this.#tint(bikes, (i) => parkedBikes[i % parkedBikes.length]!.color);

    const inside = this.#fixed(car().build(), this.#tinted, guests.map(({ x, z, turn }) => ({ x, z, size: 1, turn })));
    this.#tint(inside, (i) => guests[i % guests.length]!.color);

    // The customer who asks, on the quay.
    const [asks] = REQUEST_STOPS;
    this.#tint(this.#fixed(person().build(), this.#tinted, [{ x: asks.x, z: asks.z, size: 1, turn: -Math.PI / 2 }]), () => '#ffd02e');

    this.#signMaterial = new MeshStandardMaterial({ roughness: 0.7, emissive: '#ffffff', emissiveIntensity: 0 });
    void this.#paintSigns();

    // The light around lamps, and on the street under them.
    const plane = new PlaneGeometry(2, 2);
    const heads: Vec[] = [...ground.lamps, ...lampposts.flatMap(([x, z]) => [[x - 0.5, 3.75, z], [x + 0.5, 3.75, z]] as Vec[])];
    const pools: Vec[] = [...ground.lamps.map(([x, , z]) => [x, 0.09, z + 0.4] as Vec), ...lampposts.map(([x, z]) => [x, 0.1, z] as Vec)];
    this.#lights(plane, false, heads, () => 1.25);
    this.#lights(plane, true, pools, (i) => (i < ground.lamps.length ? 2.3 : 4.6));

    this.#people = this.#moving(person().build(), COPIES * (WALKERS + MOST_WAITING));
    this.#tint(this.#people, (i) => COATS[(i * 7 + Math.floor(i / 9)) % COATS.length]!);
    const make = { car, van, bus, cyclist } as const;
    const vehicle = (kind: Vehicle) => {
      const colors = VEHICLES.filter(([one]) => one === kind).map(([, color]) => color);
      const mesh = this.#moving(make[kind]().build(), COPIES * colors.length);
      this.#tint(mesh, (i) => colors[i % colors.length]!);
      return mesh;
    };
    this.#vehicles = { car: vehicle('car'), van: vehicle('van'), bus: vehicle('bus'), cyclist: vehicle('cyclist') };
    this.#boats = this.#moving(boat().build(), COPIES * boats.length);
    this.#tint(this.#boats, (i) => boats[i % boats.length]!.color);
    this.#beams = this.#moving(plane, COPIES * CARS, glowMaterial(true), false);

    // A door hangs from its top edge, so making it shorter rolls it up.
    const door = new Mesher();
    door.box(-DOOR.width / 2, -DOOR.height, -0.08, DOOR.width / 2, 0, 0.08, { color: '#2f7f9e' }, { color: '#2f7f9e' }, true);
    for (let i = 1; i < 6; i++) door.box(-DOOR.width / 2, -DOOR.height + i * 0.55 - 0.03, 0.08, DOOR.width / 2, -DOOR.height + i * 0.55 + 0.03, 0.12, { color: '#25667f', kind: PLANKS });
    this.#doors = this.#moving(door.build(), COPIES * GARAGE_DOORS.length, this.#solid);

    if (options.work) {
      this.#line = this.#moving(person().build(), MOST_GUESTS);
      this.#tint(this.#line, () => WAITER_COLORS.unknown);
      this.#truck = this.#moving(van().build(), 1);
      this.#tint(this.#truck, () => '#e2503c');
      this.setWork(options.work);
      if (options.work.isTruckGone) this.#left = Infinity;
    }

    this.#letter = new Mesh(letter().build(), this.#solid);
    this.#letterGlow = new InstancedMesh(plane, glowMaterial(false), 1);
    this.#letterGlow.frustumCulled = false;
    this.#water = new Mesh(new PlaneGeometry(900, 900).rotateX(-Math.PI / 2), waterMaterial());
    this.#water.position.y = -1.1;
    this.#scene.add(this.#letter, this.#letterGlow, this.#water);

    this.#setCount();
    this.#listen();
    this.#resize = new ResizeObserver(() => this.#fit());
    this.#resize.observe(host);
    this.#fit();
    renderer.setAnimationLoop((now) => this.#tick(now));
  }

  destroy(): void {
    this.#stop.abort();
    this.#resize.disconnect();
    this.#renderer.setAnimationLoop(null);
    this.#scene.traverse((one) => {
      if (!(one instanceof Mesh)) return;
      (one.geometry as BufferGeometry).dispose();
      (one.material as Material).dispose();
      if (one instanceof InstancedMesh) one.dispose();
    });
    this.#signMaterial.map?.dispose();
    this.#sun.dispose();
    this.#renderer.dispose();
    this.#renderer.domElement.remove();
  }

  /* What the player can do. */

  setSpeed(speed: number): void {
    this.#speed = speed;
  }
  setWork(work: Work): void {
    this.#work = work;
    if (!work.isTruckGone) this.#left = 0;
    const tint = this.#line!.geometry.getAttribute('tint') as InstancedBufferAttribute;
    const one = new Color();
    work.waiters.slice(0, MOST_GUESTS).forEach((waiter, i) => one.set(WAITER_COLORS[waiter]).toArray(tint.array, i * 3));
    tint.needsUpdate = true;
  }
  setHour(hour: number): void {
    this.#time = timeAt(hour, this.#time);
    this.#newsAt = 0;
  }
  setBig(isBig: boolean): void {
    this.#isBig = isBig;
    this.#setCount();
    this.#limit();
  }
  /** Fewer dots and no shadows, for a slow computer. */
  setLight(isLight: boolean): void {
    this.#isLight = isLight;
    this.#sun.castShadow = !isLight;
    this.#fit();
  }
  follow(isOn: boolean): void {
    this.#request = isOn ? 0 : null;
    this.#isHome = false;
    if (isOn) Object.assign(this.#wanted, { distance: 48 * Math.min(1.35, this.#narrow), turn: 0.2, tilt: 0.6 });
    this.#newsAt = 0;
  }
  visit(id: PlaceId): void {
    const { x, z, width, depth, height } = places[id];
    this.#request = null;
    this.#isHome = false;
    Object.assign(this.#wanted, { x: x + width / 2, y: height * 0.32, z: z + depth * 0.7, distance: (32 + height) * Math.min(1.35, this.#narrow), turn: 0.32, tilt: 0.5 });
  }
  home(): void {
    this.#request = null;
    this.#isHome = true;
    const from = this.#work ? STREET : START;
    Object.assign(this.#wanted, from, { distance: from.distance * this.#narrow * (this.#work && this.#height < 440 ? 1.14 : 1) });
  }
  /** 1 on a wide screen, more on a phone held upright, which must step back to see as much. */
  get #narrow(): number {
    return Math.max(1, Math.min(1.5, (1.65 * this.#height) / this.#width));
  }
  zoom(by: number): void {
    this.#isHome = false;
    this.#wanted.distance *= by;
    this.#limit();
  }
  rotate(by: number, tilt = 0): void {
    this.#isHome = false;
    this.#wanted.turn += by;
    this.#wanted.tilt += tilt;
    this.#limit();
  }
  /** Moves along the screen: right and down, as parts of the height of the picture. */
  pan(right: number, down: number): void {
    this.#request = null;
    this.#isHome = false;
    const { turn, distance, tilt } = this.#wanted;
    const step = distance * 0.46;
    const [r, d] = [right * step, (down * step) / Math.sin(tilt)];
    this.#wanted.x += Math.cos(turn) * r + Math.sin(turn) * d;
    this.#wanted.z += -Math.sin(turn) * r + Math.cos(turn) * d;
    this.#limit();
  }

  /** Milliseconds to draw one picture, waiting until the graphics chip is really done. */
  measure(): number {
    const gl = this.#renderer.getContext();
    const pixel = new Uint8Array(4);
    const draw = () => {
      this.#step(1 / 60);
      this.#renderer.render(this.#scene, this.#camera);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    };
    for (let i = 0; i < 5; i++) draw();
    const from = performance.now();
    for (let i = 0; i < 40; i++) draw();
    return (performance.now() - from) / 40;
  }
  get info() {
    const { calls, triangles } = this.#renderer.info.render;
    return { calls, triangles };
  }

  /* Building the scene. */

  #fixed(geometry: BufferGeometry, material: Material, spots: readonly Planted[]): InstancedMesh {
    const mesh = new InstancedMesh(geometry, material, spots.length * COPIES);
    this.#copies.forEach((copy, c) => spots.forEach(({ x, z, size, turn }, i) => {
      this.#put(mesh, c * spots.length + i, copy.x + x, 0, copy.z + z, turn, size);
    }));
    mesh.userData['each'] = spots.length;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    this.#still.push(mesh);
    this.#scene.add(mesh);
    return mesh;
  }

  #moving(geometry: BufferGeometry, count: number, material: Material = this.#tinted, hasShadow = true): InstancedMesh {
    const mesh = new InstancedMesh(geometry, material, count);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.castShadow = mesh.receiveShadow = hasShadow;
    mesh.frustumCulled = false;
    this.#scene.add(mesh);
    return mesh;
  }

  #lights(plane: PlaneGeometry, isLying: boolean, spots: readonly Vec[], size: (i: number) => number): void {
    const mesh = new InstancedMesh(plane, glowMaterial(isLying), spots.length * COPIES);
    this.#copies.forEach((copy, c) => spots.forEach(([x, y, z], i) => this.#put(mesh, c * spots.length + i, copy.x + x, y, copy.z + z, 0, size(i))));
    mesh.userData['each'] = spots.length;
    mesh.frustumCulled = false;
    this.#still.push(mesh);
    this.#scene.add(mesh);
  }

  #tint(mesh: InstancedMesh, color: (i: number) => string): void {
    const count = mesh.instanceMatrix.count;
    const values = new Float32Array(count * 3);
    const one = new Color();
    for (let i = 0; i < count; i++) one.set(color(i)).toArray(values, i * 3);
    mesh.geometry.setAttribute('tint', new InstancedBufferAttribute(values, 3));
  }

  #setCount(): void {
    const copies = this.#isBig ? COPIES : 1;
    for (const mesh of this.#still) mesh.count = copies * (mesh.userData['each'] as number);
  }

  #put(mesh: InstancedMesh, index: number, x: number, y: number, z: number, turn: number, size: number, tall = size): void {
    this.#turned.setFromAxisAngle(UP, -turn);
    mesh.setMatrixAt(index, this.#matrix.compose(this.#place.set(x, y, z), this.#turned, this.#size.set(size, tall, size)));
  }

  /** The names on the shops, all on one picture. */
  async #paintSigns(): Promise<void> {
    const signs = Object.entries(this.#options.signs) as [PlaceId, string][];
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = signs.length * 128;
    const pen = canvas.getContext('2d')!;
    await document.fonts.load('700 72px "Unbounded Variable"', 'A').catch(() => []);
    if (this.#stop.signal.aborted) return;
    const [position, normal, uv]: number[][] = [[], [], []];
    signs.forEach(([id, name], i) => {
      const isRoof = id === 'frank';
      pen.fillStyle = isRoof ? '#c93a2b' : ({ nora: '#1f5f63', bakery: '#8a3d2c', hotel: '#25346e', vet: '#1d6b52', books: '#3b2a48', dental: '#2a7480', travel: '#4a2f86' } as Partial<Record<PlaceId, string>>)[id] ?? '#12163a';
      pen.fillRect(0, i * 128, 1024, 128);
      pen.fillStyle = '#fff6e0';
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      let size = 78;
      do pen.font = `700 ${size--}px "Unbounded Variable", sans-serif`; while (pen.measureText(name).width > 950);
      pen.fillText(name, 512, i * 128 + 68);
      const { x, z, width, depth } = places[id];
      const half = Math.min(width / 2 - 0.5, isRoof ? 5.6 : 3.1);
      const tall = half * 0.25;
      const [cx, cy, cz] = [x + width / 2, isRoof ? 7.05 : 3.66, z + depth + (isRoof ? -0.85 : 0.37)];
      const [h, v] = [half, isRoof ? tall : Math.min(tall, 0.37)];
      const wide = isRoof ? h : v * 8;
      const corner = [[-wide, -v, 0, 1], [wide, -v, 1, 1], [wide, v, 1, 0], [-wide, -v, 0, 1], [wide, v, 1, 0], [-wide, v, 0, 0]] as const;
      for (const [a, b, s, t] of corner) {
        position!.push(cx + a, cy + b, cz);
        normal!.push(0, 0, 1);
        uv!.push(s, 1 - (i + t) / signs.length);
      }
    });
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    this.#signMaterial.map = this.#signMaterial.emissiveMap = texture;
    this.#signMaterial.needsUpdate = true;
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(position!), 3));
    geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal!), 3));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv!), 2));
    this.#fixed(geometry, this.#signMaterial, [{ x: 0, z: 0, size: 1, turn: 0 }]);
    // The back of the sign on the roof.
    const back = new BoxGeometry(11.5, 3.05, 0.12);
    const { frank } = places;
    const board = new Mesh(back, new MeshStandardMaterial({ color: '#8f2a20' }));
    board.position.set(frank.x + frank.width / 2, 7.05, frank.z + frank.depth - 0.93);
    board.castShadow = true;
    this.#scene.add(board);
    this.#setCount();
  }

  /* The camera. */

  #limit(): void {
    const at = this.#wanted;
    const clamp = (value: number, from: number, to: number) => Math.max(from, Math.min(to, value));
    at.distance = clamp(at.distance, LIMITS.near, (this.#isBig ? LIMITS.far * 2 : LIMITS.far) * this.#narrow);
    at.turn = clamp(at.turn, -LIMITS.turn, LIMITS.turn);
    at.tilt = clamp(at.tilt, LIMITS.low, LIMITS.high);
    const more = this.#isBig ? SPACING.x * 2 : 0;
    at.x = clamp(at.x, ISLAND.west - more, ISLAND.east + more);
    at.z = clamp(at.z, ISLAND.north - (this.#isBig ? SPACING.z * 4 : 0), ISLAND.south);
  }

  #listen(): void {
    const { signal } = this.#stop;
    const canvas = this.#renderer.domElement;
    /** Every finger or button that is down. */
    const down = new Map<number, { x: number; y: number }>();
    let moved = 0;
    let turns = false;
    canvas.addEventListener('pointerdown', (event) => {
      canvas.setPointerCapture(event.pointerId);
      if (down.size === 0) {
        moved = 0;
        turns = event.button === 2 || event.shiftKey;
      }
      down.set(event.pointerId, { x: event.clientX, y: event.clientY });
      // A second finger is never the start of a tap.
      if (down.size > 1) moved = Infinity;
    }, { signal });
    canvas.addEventListener('pointermove', (event) => {
      const from = down.get(event.pointerId);
      if (!from) return;
      const to = { x: event.clientX, y: event.clientY };
      const other = [...down].find(([id]) => id !== event.pointerId)?.[1];
      down.set(event.pointerId, to);
      const [dx, dy] = [to.x - from.x, to.y - from.y];
      if (other) {
        // Two fingers: apart is closer, a twist turns, and the middle between them moves the map.
        const [was, is] = [Math.hypot(from.x - other.x, from.y - other.y), Math.hypot(to.x - other.x, to.y - other.y)];
        const twist = Math.atan2(to.y - other.y, to.x - other.x) - Math.atan2(from.y - other.y, from.x - other.x);
        if (was > 10 && is > 10) this.zoom(was / is);
        this.rotate(Math.atan2(Math.sin(twist), Math.cos(twist)));
        this.pan(-dx / 2 / this.#height, -dy / 2 / this.#height);
        return;
      }
      moved += Math.abs(dx) + Math.abs(dy);
      if (turns) this.rotate(-dx * 0.006, dy * 0.004);
      else if (moved > (event.pointerType === 'mouse' ? 4 : 10)) this.pan(-dx / this.#height, -dy / this.#height);
    }, { signal });
    canvas.addEventListener('pointerup', (event) => {
      if (down.delete(event.pointerId) && down.size === 0 && !turns && moved <= (event.pointerType === 'mouse' ? 4 : 10)) this.#pick(event);
    }, { signal });
    canvas.addEventListener('pointercancel', (event) => down.delete(event.pointerId), { signal });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });
    canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      this.zoom(Math.exp(Math.max(-60, Math.min(60, event.deltaY)) * 0.004));
    }, { signal, passive: false });
  }

  #pick(event: PointerEvent): void {
    const box = this.#renderer.domElement.getBoundingClientRect();
    const ray = new Raycaster();
    ray.setFromCamera(new Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2), this.#camera);
    let best = Infinity;
    let picked: PlaceId | null = null;
    for (const id of PLACES) {
      const { x, z, width, depth, height } = places[id];
      const hit = ray.ray.intersectBox(new Box3(new Vector3(x, 0, z), new Vector3(x + width, height - 2, z + depth)), new Vector3());
      const far = hit ? hit.distanceTo(this.#camera.position) : Infinity;
      if (far < best) [best, picked] = [far, id];
    }
    if (picked) this.#options.onPick(picked);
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
    this.#renderer.render(this.#scene, this.#camera);
  }

  /* One picture. */

  #tick(now: number): void {
    const seconds = Math.min(0.1, (now - this.#last) / 1000);
    this.#last = now;
    this.#frames += 1;
    if (now - this.#framesFrom >= 1000) {
      this.#rate = Math.round((this.#frames * 1000) / (now - this.#framesFrom));
      this.#frames = 0;
      this.#framesFrom = now;
    }
    this.#step(seconds);
    this.#renderer.render(this.#scene, this.#camera);
    this.#tell(now);
  }

  #step(seconds: number): void {
    this.#time += seconds * this.#speed;
    if (this.#request !== null) this.#request += seconds * (this.#speed === 0 && !this.#options.isStill ? 0 : 1);
    if (this.#work?.isTruckGone) this.#left += this.#options.isStill ? Infinity : seconds;
    const hour = this.#work?.hour ?? hourAt(this.#time);
    this.#moveCamera(seconds);
    this.#shine(hour);
    this.#moveThings(hour);
  }

  #moveCamera(seconds: number): void {
    const [at, to] = [this.#now, this.#wanted];
    if (this.#request !== null) {
      const spot = requestAt(this.#request);
      to.x = spot.x;
      to.y = spot.y;
      to.z = spot.z;
    }
    const part = this.#options.isStill ? 1 : 1 - Math.exp(-seconds * 5);
    for (const key of ['x', 'y', 'z', 'distance', 'turn', 'tilt'] as const) at[key] += (to[key] - at[key]) * part;
    const flat = Math.cos(at.tilt) * at.distance;
    this.#camera.position.set(at.x + Math.sin(at.turn) * flat, at.y + Math.sin(at.tilt) * at.distance, at.z + Math.cos(at.turn) * flat);
    this.#camera.lookAt(at.x, at.y, at.z);
    this.#camera.updateMatrixWorld();
  }

  #shine(hour: number): void {
    const light = lightAt(hour);
    const { uTime, uNight, uHaze, uWater, uSun, uSunColor } = shared;
    uTime.value = this.#time % 10000;
    uNight.value = light.night;
    uHaze.value.setRGB(...light.haze, SRGBColorSpace);
    uWater.value.setRGB(...light.water, SRGBColorSpace);
    uSun.value.set(...light.sun).normalize();
    this.#sun.color.setRGB(...light.sunColor, SRGBColorSpace);
    this.#sun.intensity = light.sunPower;
    uSunColor.value.copy(this.#sun.color).multiplyScalar(Math.min(1, light.sunPower / 2));
    this.#sky.color.setRGB(...light.sky, SRGBColorSpace);
    this.#sky.groundColor.setRGB(...light.ground, SRGBColorSpace);
    this.#sky.intensity = light.skyPower;
    this.#signMaterial.emissiveIntensity = light.night * 0.75;
    // The shadows cover what the camera sees. Their picture moves in whole dots, or the edges would crawl.
    const reach = Math.max(26, Math.min(130, this.#now.distance * 0.62));
    const dot = (reach * 2) / this.#sun.shadow.mapSize.x;
    const snap = (value: number) => Math.round(value / (dot * 8)) * dot * 8;
    this.#sun.target.position.set(snap(this.#now.x), 0, snap(this.#now.z));
    this.#sun.position.copy(uSun.value).multiplyScalar(120).add(this.#sun.target.position);
    this.#sun.target.updateMatrixWorld();
    const { camera } = this.#sun.shadow;
    if (Math.abs(camera.right - reach) > 0.5) {
      Object.assign(camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 10, far: 260 });
      camera.updateProjectionMatrix();
    }
    const water = this.#water.material as ReturnType<typeof waterMaterial>;
    water.uniforms['uCentre']!.value.set(this.#now.x, 0, this.#now.z);
    water.uniforms['uReach']!.value = this.#isBig ? 420 : 190;
  }

  #moveThings(hour: number): void {
    const time = this.#time;
    const copies = this.#isBig ? COPIES : 1;
    const counts: Record<Vehicle, number> = { car: 0, van: 0, bus: 0, cyclist: 0 };
    let person = 0;
    for (let c = 0; c < copies; c++) {
      const { x: ox, z: oz } = this.#copies[c]!;
      // Every quarter of the big city is at another moment of the walk.
      const own = time + c * 37;
      const step = (at: Mover, bob: number) => this.#put(this.#people, person++, ox + at.x, bob, oz + at.z, at.angle, at.there || 0.0001);
      for (let i = 0; i < WALKERS; i++) step(walkerAt(i, own, this.#work ? hour : undefined), Math.abs(Math.sin(own * 5 + i * 1.7)) * 0.09);
      // Nora's own line would mix with the one from the hotel.
      for (let i = 0; i < (this.#work ? 0 : MOST_WAITING); i++) step(waiterAt(i, time), 0);
      for (let i = 0; i < CARS; i++) {
        const [kind] = VEHICLES[i]!;
        const at = carAt(i, own, this.#work ? hour : undefined);
        const size = at.there || 0.0001;
        this.#put(this.#vehicles[kind], counts[kind]++, ox + at.x, 0.04, oz + at.z, at.angle, size);
        const reach = kind === 'cyclist' ? 1.6 : 3.4;
        this.#put(this.#beams, c * CARS + i, ox + at.x + Math.cos(at.angle) * reach, 0.12, oz + at.z + Math.sin(at.angle) * reach, at.angle, size * (kind === 'cyclist' ? 1.3 : 2.7));
      }
      const { frank } = places;
      GARAGE_DOORS.forEach((at, i) => this.#put(this.#doors, c * 3 + i, ox + frank.x + at, DOOR.height + 0.08, oz + frank.z + frank.depth - 0.22, 0, 1, Math.max(0.03, 1 - doorAt(i, own, this.#work ? hour : undefined))));
      boats.forEach(({ x, z, turn }, i) => this.#put(this.#boats, c * boats.length + i, ox + x, -1.32 + Math.sin(time * 0.9 + i * 2) * 0.09, oz + z, turn + Math.sin(time * 0.5 + i) * 0.025, 1));
    }
    this.#people.count = person;
    for (const [kind, mesh] of Object.entries(this.#vehicles)) mesh.count = counts[kind as Vehicle];
    this.#beams.count = copies * CARS;
    this.#doors.count = copies * GARAGE_DOORS.length;
    this.#boats.count = copies * boats.length;
    for (const mesh of [this.#people, ...Object.values(this.#vehicles), this.#beams, this.#doors, this.#boats]) mesh.instanceMatrix.needsUpdate = true;

    if (this.#work && this.#line && this.#truck) {
      const count = Math.min(MOST_GUESTS, this.#work.waiters.length);
      for (let i = 0; i < count; i++) {
        const { x, z, angle } = guestSpot(i);
        this.#put(this.#line, i, x, 0, z, angle, 1);
      }
      this.#line.count = count;
      const at = truckAt(this.#left);
      this.#put(this.#truck, 0, at.x, 0.06, at.z, at.angle, at.there * 1.12 || 0.0001);
      this.#line.instanceMatrix.needsUpdate = this.#truck.instanceMatrix.needsUpdate = true;
    }

    const isSent = this.#request !== null;
    this.#letter.visible = this.#letterGlow.visible = isSent;
    if (isSent) {
      const at = requestAt(this.#request!);
      const float = Math.sin(this.#request! * 3) * 0.12;
      this.#letter.position.set(at.x, at.y + 0.9 + float, at.z);
      this.#letter.rotation.y = this.#now.turn;
      this.#letter.scale.setScalar(1.15);
      this.#put(this.#letterGlow, 0, at.x, at.y + 0.9 + float, at.z, 0, 2.2);
      this.#letterGlow.instanceMatrix.needsUpdate = true;
    }
  }

  #tell(now: number): void {
    const spots = {} as Record<PlaceId, LabelSpot>;
    for (const id of PLACES) {
      const { x, z, width, depth, height } = places[id];
      const at = this.#place.set(x + width / 2, height, z + depth * 0.6).project(this.#camera);
      spots[id] = { x: ((at.x + 1) / 2) * this.#width, y: ((1 - at.y) / 2) * this.#height, isVisible: Math.abs(at.x) < 0.98 && Math.abs(at.y) < 0.98 };
    }
    this.#options.onLabels(spots);
    if (now - this.#newsAt < 200) return;
    this.#newsAt = now;
    const hour = this.#work?.hour ?? hourAt(this.#time);
    this.#options.onNews({ hour, waiting: Math.round(waitingAt(hour)), stop: this.#request === null ? null : requestAt(this.#request).stop, frames: this.#rate });
  }
}

