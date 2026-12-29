import {
  BoxGeometry, Color, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, SphereGeometry, TubeGeometry, CatmullRomCurve3, Vector3,
  type BufferGeometry, type Material, type WebGLRenderer,
} from 'three';
import { DEPOTS, hourOf, type ShopSight, type StreetId, type Trip } from '../../game/street';
import { SHOPS, type ShopId } from '../../sim/district-city';
import type { Planted } from '../quarter/ground';
import { cityMaterial, waterMaterial } from '../quarter/material';
import { buildingAt, Daylight, listen, moveCamera, paintSigns, startRenderer, type CameraSpot, type Hands, type Sign } from '../quarter/rig';
import { bike, boat, car, cypress, lamppost, letter, person, tree, van } from '../quarter/things';
import { bikes, boatAt, boats, guest, lightHour, walkerAt, WALKERS } from './decor';
import { board, bushes, cypresses, lampposts, secondShop, street, trees } from './ground';
import { boardOf, BOARDS, boardSpot, follow, letterSpots, MOST_LETTERS, truckAt, type Board } from './life';
import { arc, FIELD, firstLook, ISLAND, linkColor, lots, LOTS, nameSpot } from './plan';

/** A coloured line from one roof to another. */
export interface Line { readonly from: StreetId; readonly to: StreetId; readonly color: string }
export type Spots = Readonly<Record<StreetId, readonly [x: number, y: number]>>;
interface Options {
  readonly signs: Readonly<Partial<Record<StreetId, string>>>;
  readonly isStill: boolean;
  readonly isTouch: boolean;
  /** After every picture in which the camera or the size has changed: where the names belong. */
  readonly onMove: (spots: Spots, width: number, height: number) => void;
  /** Pictures in the last second. */
  readonly onRate: (frames: number) => void;
  readonly onPick: (id: StreetId) => void;
}

const LIMITS = { near: 30, low: 0.5, high: 1.2, turn: 0.8 } as const;
const UP = new Vector3(0, 1, 0);
const COATS = ['#e8573f', '#2b50f2', '#ffd02e', '#17a673', '#f7efe2', '#7a4bd6', '#ff9ac0', '#3a3f63', '#46b3c9', '#f08a3c'];
/** Trucks of one supplier that can be on the road at once. */
const MOST_TRUCKS = 8;
const SIGNS: Readonly<Partial<Record<StreetId, string>>> = { frank: '#c93a2b', miller: '#8f2a20', harbor: '#25567f', nora: '#1f5f63', nora2: '#1f5f63', rosa: '#8a3d2c', hotel: '#25346e', clinic: '#1d6b52', dentist: '#2a7480' };

/** Draws the street of the first district with three.js. It knows nothing of the rules, only what it is told to show. */
export class StreetView implements Hands {
  readonly #host: HTMLElement;
  readonly #options: Options;
  readonly #renderer: WebGLRenderer;
  readonly #scene = new Scene();
  readonly #camera = new PerspectiveCamera(FIELD, 1, 4, 700);
  readonly #daylight = new Daylight(this.#scene);
  readonly #solid = cityMaterial();
  readonly #tinted = cityMaterial(true);
  readonly #signMaterial = new MeshStandardMaterial({ roughness: 0.7 });
  readonly #people: InstancedMesh;
  readonly #boats: InstancedMesh;
  readonly #water: Mesh;
  readonly #empty: Mesh;
  readonly #rented: Mesh;
  readonly #lines = new Group();
  readonly #stop = new AbortController();
  readonly #resize: ResizeObserver;
  readonly #wanted: CameraSpot = { ...firstLook(1, 1) };
  readonly #now: CameraSpot = { ...this.#wanted };
  #isHome = true;
  #isLight = false;
  #farthest = 200;
  /** The time of the city, the time that the map shows, and how long a step lasts in milliseconds. */
  #clock = 0;
  #shown = -1;
  #step = 0;
  #shownHour = 9;
  #trips: readonly Trip[] = [];
  #shops: Readonly<Record<ShopId, ShopSight>> | null = null;
  readonly #trucks: Readonly<Record<Trip['source'], InstancedMesh>>;
  readonly #letters: InstancedMesh;
  /** How big each letter is just now, from 0 to 1. A new one grows. */
  readonly #sizes = new Float32Array(SHOPS.length * MOST_LETTERS);
  readonly #boards: Readonly<Record<Board, InstancedMesh>>;
  readonly #matrix = new Matrix4();
  readonly #place = new Vector3();
  readonly #turned = new Quaternion();
  readonly #size = new Vector3();
  #time = 0;
  #width = 1;
  #height = 1;
  #last = 0;
  #frames = 0;
  #framesFrom = 0;
  #told = '';

  constructor(host: HTMLElement, options: Options) {
    this.#host = host;
    this.#options = options;
    this.#renderer = startRenderer(host, options.isTouch);

    this.#add(street().build());
    this.#empty = this.#add(secondShop(false).build());
    this.#rented = this.#add(secondShop(true).build());
    this.#rented.visible = false;
    this.#many(tree().build(), [...trees, ...bushes]);
    this.#many(cypress().build(), cypresses);
    this.#many(lamppost().build(), lampposts.map(([x, z]) => ({ x, z, size: 1, turn: 0 })));
    this.#trucks = Object.fromEntries(DEPOTS.map((id) => {
      return [id, this.#moving(van().build(), MOST_TRUCKS, () => linkColor(id))];
    })) as unknown as Record<Trip['source'], InstancedMesh>;
    this.#people = this.#moving(person().build(), WALKERS, (i) => COATS[(i * 7 + Math.floor(i / 9)) % COATS.length]!);
    this.#boats = this.#moving(boat().build(), boats.length, (i) => boats[i]!);
    for (const [geometry, spots] of [[bike().build(), bikes], [car().build(), [guest]]] as const) {
      const mesh = this.#moving(geometry, spots.length, (i) => spots[i]!.color);
      spots.forEach(({ x, z, turn }, i) => this.#put(mesh, i, x, 0.02, z, turn, 1));
      this.#show(mesh, spots.length);
    }
    this.#letters = this.#moving(letter().build(), this.#sizes.length);
    this.#boards = Object.fromEntries(BOARDS.map((one) => [one, this.#moving(board(one).build(), SHOPS.length)])) as unknown as Record<Board, InstancedMesh>;
    this.#water = new Mesh(new PlaneGeometry(900, 900).rotateX(-Math.PI / 2), waterMaterial());
    this.#water.position.y = -1.1;
    this.#scene.add(this.#water, this.#lines);
    void this.#paintSigns();

    listen(this.#renderer.domElement, this.#stop.signal, this, () => this.#height, (event) => {
      const picked = buildingAt(event, this.#renderer.domElement, this.#camera, LOTS, lots);
      if (picked) this.#options.onPick(picked);
    });
    this.#resize = new ResizeObserver(() => this.#fit());
    this.#resize.observe(host);
    this.#fit();
    this.#renderer.setAnimationLoop((now) => this.#tick(now));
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
    this.#daylight.dispose();
    this.#renderer.dispose();
    this.#renderer.domElement.remove();
  }

  /* What it is told to show. */

  /** The time of the city, and how many milliseconds a step lasts at this speed. */
  setClock(time: number, step: number): void {
    this.#clock = time;
    this.#step = step;
  }
  setTrips(trips: readonly Trip[]): void {
    this.#trips = trips;
  }
  setShops(shops: Readonly<Record<ShopId, ShopSight>>): void {
    // What is already there when the map opens does not grow.
    const isFirst = !this.#shops;
    this.#shops = shops;
    if (isFirst) this.#moveLetters(1);
    for (const one of BOARDS) {
      const mesh = this.#boards[one];
      const here = SHOPS.filter((shop) => boardOf(shops[shop].status) === one);
      here.forEach((shop, i) => this.#put(mesh, i, ...boardSpot(shop), 0, 1));
      this.#show(mesh, here.length);
    }
  }
  setRented(isRented: boolean): void {
    this.#rented.visible = isRented;
    this.#empty.visible = !isRented;
  }
  setLines(lines: readonly Line[]): void {
    this.#clearLines();
    for (const { from, to, color } of lines) {
      const points = arc(from, to).map((point) => new Vector3(...point));
      // Bright in every light, and never hidden behind a chimney.
      const paint = new MeshBasicMaterial({ color, depthTest: false, transparent: true, toneMapped: false });
      const tube = new Mesh(new TubeGeometry(new CatmullRomCurve3(points), 40, 0.3, 8), paint);
      const end = new Mesh(new SphereGeometry(0.95, 14, 10), paint);
      end.position.copy(points.at(-1)!);
      tube.renderOrder = end.renderOrder = 5;
      this.#lines.add(tube, end);
    }
  }
  /** Fewer dots and no shadows, for a slow device. */
  setLight(isLight: boolean): void {
    this.#isLight = isLight;
    this.#daylight.hasShadows = !isLight;
    this.#fit();
  }

  /* The camera. It never goes anywhere by itself. */

  visit(id: StreetId): void {
    const { x, z, width, depth, height } = lots[id];
    this.#isHome = false;
    Object.assign(this.#wanted, { x: x + width / 2, y: height * 0.3, z: z + depth * 0.8, distance: Math.min(this.#farthest * 0.7, 40 + height), turn: 0.16, tilt: 0.72 });
  }
  home(): void {
    this.#isHome = true;
    Object.assign(this.#wanted, firstLook(this.#width, this.#height));
    this.#farthest = this.#wanted.distance * 1.25;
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
    const { turn, distance, tilt } = this.#wanted;
    const step = distance * 0.46;
    const [r, d] = [right * step, (down * step) / Math.sin(tilt)];
    this.#wanted.x += Math.cos(turn) * r + Math.sin(turn) * d;
    this.#wanted.z += -Math.sin(turn) * r + Math.cos(turn) * d;
    this.#limit();
  }
  #limit(): void {
    this.#isHome = false;
    const at = this.#wanted;
    const clamp = (value: number, from: number, to: number) => Math.max(from, Math.min(to, value));
    at.distance = clamp(at.distance, LIMITS.near, this.#farthest);
    at.turn = clamp(at.turn, -LIMITS.turn, LIMITS.turn);
    at.tilt = clamp(at.tilt, LIMITS.low, LIMITS.high);
    at.x = clamp(at.x, ISLAND.west, ISLAND.east);
    at.z = clamp(at.z, ISLAND.north, ISLAND.south);
  }

  /** Milliseconds to draw one picture, waiting until the graphics chip is really done. */
  measure(): number {
    const gl = this.#renderer.getContext();
    const pixel = new Uint8Array(4);
    const draw = () => {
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

  #add(geometry: BufferGeometry, material: Material = this.#solid): Mesh {
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    this.#scene.add(mesh);
    return mesh;
  }
  #many(geometry: BufferGeometry, spots: readonly Planted[]): void {
    const mesh = new InstancedMesh(geometry, this.#solid, spots.length);
    spots.forEach(({ x, z, size, turn }, i) => mesh.setMatrixAt(i, new Matrix4().compose(new Vector3(x, 0, z), new Quaternion().setFromAxisAngle(UP, -turn), new Vector3(size, size, size))));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    this.#scene.add(mesh);
  }
  #moving(geometry: BufferGeometry, count: number, color?: (i: number) => string): InstancedMesh {
    const mesh = new InstancedMesh(geometry, color ? this.#tinted : this.#solid, count);
    if (color) geometry.setAttribute('tint', new InstancedBufferAttribute(new Float32Array(Array.from({ length: count }, (_, i) => new Color(color(i)).toArray()).flat()), 3));
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.count = 0;
    this.#scene.add(mesh);
    return mesh;
  }
  #put(mesh: InstancedMesh, index: number, x: number, y: number, z: number, turn: number, size: number): void {
    this.#turned.setFromAxisAngle(UP, -turn);
    mesh.setMatrixAt(index, this.#matrix.compose(this.#place.set(x, y, z), this.#turned, this.#size.setScalar(size)));
  }
  #show(mesh: InstancedMesh, count: number): void {
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
  }
  #moveTrucks(): void {
    for (const source of DEPOTS) {
      const mesh = this.#trucks[source];
      const all = this.#trips.filter((trip) => trip.source === source).flatMap((trip) => truckAt(this.#shown, trip) ?? []).slice(0, MOST_TRUCKS);
      all.forEach(({ x, z, angle, there }, i) => this.#put(mesh, i, x, 0.06, z, angle, 1.25 * there + 0.001));
      this.#show(mesh, all.length);
    }
  }
  #moveDecor(): void {
    // A slow device draws fewer people first, because they mean nothing.
    const people = this.#isLight ? WALKERS / 4 : WALKERS;
    for (let i = 0; i < people; i++) {
      const { x, z, angle } = walkerAt(i, this.#time);
      this.#put(this.#people, i, x, Math.abs(Math.sin(this.#time * 5 + i)) * 0.05, z, angle, 1);
    }
    this.#show(this.#people, people);
    boats.forEach((_, i) => {
      const { x, z, angle } = boatAt(i, this.#time);
      this.#put(this.#boats, i, x, -1.32 + Math.sin(this.#time * 0.9 + i * 2) * 0.09, z, angle + Math.sin(this.#time * 0.5 + i) * 0.025, 1);
    });
    this.#show(this.#boats, boats.length);
  }
  #moveLetters(part: number): void {
    let count = 0;
    SHOPS.forEach((shop, s) => {
      const waiting = this.#shops?.[shop].waiting ?? 0;
      const spots = letterSpots(shop, waiting);
      for (let i = 0; i < MOST_LETTERS; i++) {
        const at = s * MOST_LETTERS + i;
        this.#sizes[at]! += (Number(i < waiting) - this.#sizes[at]!) * part;
        const spot = spots[i] ?? letterSpots(shop, MOST_LETTERS)[i]!;
        if (this.#sizes[at]! < 0.02) continue;
        this.#put(this.#letters, count++, spot[0], spot[1] + Math.sin(this.#time * 2 + at * 1.7) * 0.18, spot[2], 0, 1.1 * this.#sizes[at]!);
      }
    });
    this.#show(this.#letters, count);
  }
  #clearLines(): void {
    for (const one of [...this.#lines.children]) {
      this.#lines.remove(one);
      ((one as Mesh).geometry as BufferGeometry).dispose();
      ((one as Mesh).material as Material).dispose();
    }
  }
  async #paintSigns(): Promise<void> {
    const signs = (Object.entries(this.#options.signs) as [StreetId, string][]).filter(([id]) => id !== 'nora2').map(([id, text]): Sign => {
      const { x, z, width, depth } = lots[id];
      const isRoof = ['frank', 'miller', 'harbor'].includes(id);
      const half = Math.min(width / 2 - 0.5, 5);
      const tall = isRoof ? half * 0.22 : 0.37;
      return { text, color: SIGNS[id] ?? '#12163a', x: x + width / 2, y: isRoof ? (id === 'frank' ? 5.75 : 4.7) + tall : 3.66, z: z + depth + (isRoof ? -0.6 : 0.37), wide: isRoof ? half : tall * 8, tall };
    });
    const geometry = await paintSigns(signs, this.#signMaterial, this.#stop.signal);
    if (!geometry) return;
    this.#add(geometry, this.#signMaterial);
    // The boards behind the signs on the roofs.
    for (const { x, y, z, wide, tall } of signs.filter(({ tall }) => tall > 0.5)) this.#add(new BoxGeometry(wide * 2 + 0.3, tall * 2 + 0.3, 0.14), new MeshStandardMaterial({ color: '#5a3a3a' })).position.set(x, y, z - 0.09);
  }

  /* One picture. */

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
    this.#frames += 1;
    if (now - this.#framesFrom >= 1000) {
      this.#options.onRate(Math.round((this.#frames * 1000) / (now - this.#framesFrom)));
      this.#frames = 0;
      this.#framesFrom = now;
    }
    this.#draw(seconds);
  }
  #draw(seconds: number): void {
    const { isStill } = this.#options;
    const part = isStill ? 1 : 1 - Math.exp(-seconds * 5);
    if (!isStill) this.#time += seconds;
    this.#shown = isStill || this.#shown < 0 ? this.#clock : follow(this.#shown, this.#clock, seconds * 1000, this.#step);
    this.#moveTrucks();
    this.#moveDecor();
    this.#moveLetters(isStill ? 1 : 1 - Math.exp(-seconds * 7));
    // A new morning comes with a short turn of the light, not with a night.
    this.#shownHour += (hourOf(this.#shown) - this.#shownHour) * (isStill ? 1 : 1 - Math.exp(-seconds * 3));
    moveCamera(this.#camera, this.#now, this.#wanted, part);
    this.#daylight.shine(lightHour(this.#shownHour), this.#time, this.#now);
    const { uniforms } = this.#water.material as ReturnType<typeof waterMaterial>;
    uniforms['uCentre']!.value.set(this.#now.x, 0, this.#now.z);
    uniforms['uReach']!.value = 230;
    this.#renderer.render(this.#scene, this.#camera);
    this.#tell();
  }
  #tell(): void {
    const place = new Vector3();
    const spots = Object.fromEntries(LOTS.map((id) => {
      const { x, y } = place.set(...nameSpot(id)).project(this.#camera);
      return [id, [Math.round(((x + 1) / 2) * this.#width), Math.round(((1 - y) / 2) * this.#height)]];
    })) as unknown as Spots;
    const text = `${this.#width} ${this.#height} ${Object.values(spots).join(' ')}`;
    if (text === this.#told) return;
    this.#told = text;
    this.#options.onMove(spots, this.#width, this.#height);
  }
}
