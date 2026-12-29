import {
  BoxGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, SphereGeometry, TubeGeometry, CatmullRomCurve3, Vector3,
  type BufferGeometry, type Material, type WebGLRenderer,
} from 'three';
import type { StreetId } from '../../game/street';
import type { Planted } from '../quarter/ground';
import { cityMaterial, waterMaterial } from '../quarter/material';
import { buildingAt, Daylight, listen, moveCamera, paintSigns, startRenderer, type CameraSpot, type Hands, type Sign } from '../quarter/rig';
import { lamppost, tree } from '../quarter/things';
import { bushes, lampposts, secondShop, street, trees } from './ground';
import { arc, FIELD, firstLook, ISLAND, lots, LOTS, nameSpot } from './plan';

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
  readonly #signMaterial = new MeshStandardMaterial({ roughness: 0.7 });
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
  #hour = 9;
  #shownHour = 9;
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
    this.#many(lamppost().build(), lampposts.map(([x, z]) => ({ x, z, size: 1, turn: 0 })));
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

  setHour(hour: number): void {
    this.#hour = hour;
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
    // A new morning comes with a short turn of the light, not with a night.
    this.#shownHour += (this.#hour - this.#shownHour) * (isStill ? 1 : 1 - Math.exp(-seconds * 3));
    moveCamera(this.#camera, this.#now, this.#wanted, part);
    this.#daylight.shine(this.#shownHour, this.#time, this.#now);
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
