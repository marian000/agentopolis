import {
  BasicShadowMap, Box3, BufferAttribute, BufferGeometry, CanvasTexture, DirectionalLight, HemisphereLight, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, Raycaster, Scene,
  SRGBColorSpace, Vector2, Vector3, WebGLRenderer, type MeshStandardMaterial,
} from 'three';
import { lightAt } from './light';
import { shared } from './material';

/** What every 3D map shares: the renderer, the fingers, the camera, the sun and the names on the shops. */

export function startRenderer(host: HTMLElement, isTouch: boolean): WebGLRenderer {
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  // A phone gets one look at the shadow for each dot, not five. It is lighter, and the soft kind
  // leaves the whole city in the shade where the graphics cannot compare depths, as in the iOS Simulator.
  renderer.shadowMap.type = isTouch ? BasicShadowMap : PCFShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.append(renderer.domElement);
  return renderer;
}

/** What the fingers and the mouse can do. */
export interface Hands {
  zoom(by: number): void;
  rotate(by: number, tilt?: number): void;
  /** Along the screen, right and down, as parts of the height of the picture. */
  pan(right: number, down: number): void;
}

export function listen(canvas: HTMLCanvasElement, signal: AbortSignal, hands: Hands, height: () => number, onTap: (event: PointerEvent) => void): void {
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
      if (was > 10 && is > 10) hands.zoom(was / is);
      hands.rotate(Math.atan2(Math.sin(twist), Math.cos(twist)));
      hands.pan(-dx / 2 / height(), -dy / 2 / height());
      return;
    }
    moved += Math.abs(dx) + Math.abs(dy);
    if (turns) hands.rotate(-dx * 0.006, dy * 0.004);
    else if (moved > (event.pointerType === 'mouse' ? 4 : 10)) hands.pan(-dx / height(), -dy / height());
  }, { signal });
  canvas.addEventListener('pointerup', (event) => {
    if (down.delete(event.pointerId) && down.size === 0 && !turns && moved <= (event.pointerType === 'mouse' ? 4 : 10)) onTap(event);
  }, { signal });
  canvas.addEventListener('pointercancel', (event) => down.delete(event.pointerId), { signal });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    hands.zoom(Math.exp(Math.max(-60, Math.min(60, event.deltaY)) * 0.004));
  }, { signal, passive: false });
}

/** A building as a block, from the south-west corner on the ground. */
export interface Block { readonly x: number; readonly z: number; readonly width: number; readonly depth: number; readonly height: number }
/** The nearest building under the finger. */
export function buildingAt<Id extends string>(event: PointerEvent, canvas: HTMLCanvasElement, camera: PerspectiveCamera, ids: readonly Id[], blocks: Readonly<Record<Id, Block>>): Id | null {
  const box = canvas.getBoundingClientRect();
  const ray = new Raycaster();
  ray.setFromCamera(new Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2), camera);
  let best = Infinity;
  let picked: Id | null = null;
  for (const id of ids) {
    const { x, z, width, depth, height } = blocks[id];
    const hit = ray.ray.intersectBox(new Box3(new Vector3(x, 0, z), new Vector3(x + width, height, z + depth)), new Vector3());
    const far = hit ? hit.distanceTo(camera.position) : Infinity;
    if (far < best) [best, picked] = [far, id];
  }
  return picked;
}

export interface CameraSpot { x: number; y: number; z: number; distance: number; turn: number; tilt: number }
/** Brings the camera nearer to where it wants to be. `part` is 1 to jump there. */
export function moveCamera(camera: PerspectiveCamera, at: CameraSpot, to: CameraSpot, part: number): void {
  for (const key of ['x', 'y', 'z', 'distance', 'turn', 'tilt'] as const) at[key] += (to[key] - at[key]) * part;
  const flat = Math.cos(at.tilt) * at.distance;
  camera.position.set(at.x + Math.sin(at.turn) * flat, at.y + Math.sin(at.tilt) * at.distance, at.z + Math.cos(at.turn) * flat);
  camera.lookAt(at.x, at.y, at.z);
  camera.updateMatrixWorld();
}

/** The sun, the sky and the shadows of one map. */
export class Daylight {
  readonly #sun = new DirectionalLight();
  readonly #sky = new HemisphereLight();

  constructor(scene: Scene) {
    scene.background = shared.uHaze.value;
    this.#sun.castShadow = true;
    this.#sun.shadow.mapSize.set(2048, 2048);
    this.#sun.shadow.bias = -0.0004;
    this.#sun.shadow.normalBias = 0.06;
    scene.add(this.#sun, this.#sun.target, this.#sky);
  }

  set hasShadows(has: boolean) {
    this.#sun.castShadow = has;
  }

  /** The light of an hour, where the camera looks, with shadows up to `most` away. Returns how dark it is, from 0 to 1. */
  shine(hour: number, time: number, look: CameraSpot, most = 130): number {
    const light = lightAt(hour);
    const { uTime, uNight, uHaze, uWater, uSun, uSunColor } = shared;
    uTime.value = time % 10000;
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
    // The shadows cover what the camera sees. Their picture moves in whole dots, or the edges would crawl.
    const reach = Math.max(26, Math.min(most, look.distance * 0.62));
    const dot = (reach * 2) / this.#sun.shadow.mapSize.x;
    const snap = (value: number) => Math.round(value / (dot * 8)) * dot * 8;
    this.#sun.target.position.set(snap(look.x), 0, snap(look.z));
    this.#sun.position.copy(uSun.value).multiplyScalar(Math.max(120, reach)).add(this.#sun.target.position);
    this.#sun.target.updateMatrixWorld();
    const { camera } = this.#sun.shadow;
    if (Math.abs(camera.right - reach) > 0.5) {
      Object.assign(camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 10, far: Math.max(260, reach * 2.4) });
      camera.updateProjectionMatrix();
    }
    return light.night;
  }

  dispose(): void {
    this.#sun.dispose();
  }
}

/** A name on a building: its middle, and half of its width and height. */
export interface Sign { readonly text: string; readonly color: string; readonly x: number; readonly y: number; readonly z: number; readonly wide: number; readonly tall: number }
/** All the names on one picture, painted into the material. Null when the map was closed before the letters came. */
export async function paintSigns(signs: readonly Sign[], material: MeshStandardMaterial, signal: AbortSignal): Promise<BufferGeometry | null> {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = signs.length * 128;
  const pen = canvas.getContext('2d')!;
  await document.fonts.load('700 72px "Unbounded Variable"', 'A').catch(() => []);
  if (signal.aborted) return null;
  const [position, normal, uv]: number[][] = [[], [], []];
  signs.forEach(({ text, color, x, y, z, wide, tall }, i) => {
    pen.fillStyle = color;
    pen.fillRect(0, i * 128, 1024, 128);
    pen.fillStyle = '#fff6e0';
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    let size = 78;
    do pen.font = `700 ${size--}px "Unbounded Variable", sans-serif`; while (pen.measureText(text).width > 950);
    pen.fillText(text, 512, i * 128 + 68);
    const corner = [[-wide, -tall, 0, 1], [wide, -tall, 1, 1], [wide, tall, 1, 0], [-wide, -tall, 0, 1], [wide, tall, 1, 0], [-wide, tall, 0, 0]] as const;
    for (const [a, b, s, t] of corner) {
      position!.push(x + a, y + b, z);
      normal!.push(0, 0, 1);
      uv!.push(s, 1 - (i + t) / signs.length);
    }
  });
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  material.map = material.emissiveMap = texture;
  material.needsUpdate = true;
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position!), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal!), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv!), 2));
  return geometry;
}
