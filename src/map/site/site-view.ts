import {
  Color, DynamicDrawUsage, Fog, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Quaternion, RingGeometry, Scene, Vector3,
  type BufferGeometry, type Material, type WebGLRenderer,
} from 'three';
import { cityMaterial, shared } from '../quarter/material';
import { buildingAt, Daylight, moveCamera, paintSigns, startRenderer, type Block, type CameraSpot } from '../quarter/rig';
import { FIELD, fitLook, type Copies, type Site } from './site';

export type SiteSpots = ReadonlyMap<string, readonly [x: number, y: number]>;
interface Options {
  readonly isStill: boolean;
  readonly isTouch: boolean;
  /** Where the names go, whenever the picture has moved. */
  readonly onMove: (spots: SiteSpots, width: number, height: number) => void;
  readonly onRate: (frames: number) => void;
  readonly onPick: (id: string) => void;
}
const UP = new Vector3(0, 1, 0);
/** How far the picture leans when the mouse moves over it. */
const LEAN = 0.05;

/** Draws a client's workplace with three.js. The camera only goes to the places of the site, so nobody can get lost in it. */
export class SiteView {
  readonly #host: HTMLElement;
  readonly #site: Site;
  readonly #options: Options;
  readonly #renderer: WebGLRenderer;
  readonly #scene = new Scene();
  readonly #fog = new Fog(0xffffff, 100, 300);
  readonly #camera = new PerspectiveCamera(FIELD, 1, 2, 600);
  readonly #daylight = new Daylight(this.#scene);
  readonly #stop = new AbortController();
  readonly #resize: ResizeObserver;
  readonly #sight: IntersectionObserver;
  readonly #copies: { readonly one: Copies; readonly mesh: InstancedMesh }[];
  readonly #ring: Mesh;
  readonly #blocks: Readonly<Record<string, Block>>;
  readonly #ids: readonly string[];
  readonly #now: CameraSpot;
  #place: string | null = null;
  #isMeeting = false;
  /** How much the panels cover on the right and at the bottom, in pixels, now and soon. */
  #cover = 0;
  #wantedCover = 0;
  #under = 0;
  #wantedUnder = 0;
  #lean = 0;
  #hour = 9;
  #wantedHour = 9;
  #time = 0;
  #width = 1;
  #height = 1;
  #last = 0;
  #frames = 0;
  #framesFrom = 0;
  #isSeen = true;
  #isLight = false;
  #isReady = false;
  #told = '';
  readonly #matrix = new Matrix4();
  readonly #point = new Vector3();
  readonly #turned = new Quaternion();
  readonly #size = new Vector3(1, 1, 1);

  constructor(host: HTMLElement, site: Site, options: Options) {
    this.#host = host;
    this.#site = site;
    this.#options = options;
    this.#now = { ...site.home };
    this.#ids = Object.keys(site.places);
    this.#blocks = Object.fromEntries(Object.entries(site.places).map(([id, { block }]) => [id, block]));
    this.#renderer = startRenderer(host, options.isTouch);
    this.#scene.fog = this.#fog;
    const solid = new Mesh(site.shape().build(), cityMaterial());
    solid.castShadow = solid.receiveShadow = true;
    this.#scene.add(solid);
    this.#copies = site.copies.map((one) => {
      const count = one.at(0, false).length;
      const geometry = one.shape().build();
      geometry.setAttribute('tint', new InstancedBufferAttribute(new Float32Array(Array.from({ length: count }, (_, i) => new Color(one.colors[i % one.colors.length]!).toArray()).flat()), 3));
      const mesh = new InstancedMesh(geometry, cityMaterial(true), count);
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      this.#scene.add(mesh);
      return { one, mesh };
    });
    this.#ring = new Mesh(new RingGeometry(0.94, 1, 56).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#1240e0', transparent: true, depthWrite: false, toneMapped: false }));
    this.#ring.visible = false;
    this.#scene.add(this.#ring);
    const paint = new MeshStandardMaterial({ roughness: 0.7, emissive: '#ffffff', emissiveIntensity: 0 });
    void paintSigns(site.signs, paint, this.#stop.signal).then((geometry) => { if (geometry) this.#scene.add(new Mesh(geometry, paint)); });

    const { signal } = this.#stop;
    const canvas = this.#renderer.domElement;
    canvas.addEventListener('click', (event) => {
      const picked = buildingAt(event as PointerEvent, canvas, this.#camera, this.#ids, this.#blocks);
      if (picked) options.onPick(picked);
    }, { signal });
    if (!options.isStill && !options.isTouch) window.addEventListener('pointermove', (event) => { this.#lean = (event.clientX / window.innerWidth - 0.5) * 2 * LEAN; }, { signal });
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

  /** Goes to a place, or shows everything, and leaves room for the panels on the right and at the bottom. */
  visit(place: string | null, cover: number, under: number): void {
    this.#place = place;
    this.#wantedCover = Math.min(cover, this.#width * 0.8);
    this.#wantedUnder = Math.min(under, this.#height * 0.2);
    if (!this.#isReady || this.#options.isStill) [this.#cover, this.#under] = [this.#wantedCover, this.#wantedUnder];
    const block = place === null ? undefined : this.#blocks[place];
    this.#ring.visible = !!block;
    if (block) {
      this.#ring.position.set(block.x + block.width / 2, 0.07, block.z + block.depth / 2);
      this.#ring.scale.setScalar(Math.max(block.width, block.depth) * 0.62);
    }
    if (!this.#isReady || this.#options.isStill) this.#jump();
    this.#isReady = true;
  }
  setMeeting(isMeeting: boolean): void {
    this.#isMeeting = isMeeting;
    if (this.#isReady) this.#draw(0);
  }
  setHour(hour: number): void {
    this.#wantedHour = hour;
    if (this.#options.isStill || !this.#isReady) this.#hour = hour;
  }
  /** Fewer dots and no shadows, for a slow device. */
  setLight(isLight: boolean): void {
    this.#isLight = isLight;
    this.#daylight.hasShadows = !isLight;
    this.#fit();
  }

  #wanted(): CameraSpot {
    const look = (this.#place === null ? undefined : this.#site.places[this.#place]?.look) ?? this.#site.home;
    return fitLook({ ...look, turn: look.turn + this.#lean }, (this.#width - this.#wantedCover) / (this.#height - this.#wantedUnder));
  }
  #jump(): void {
    Object.assign(this.#now, this.#wanted());
    this.#draw(0);
  }
  #fit(): void {
    this.#width = Math.max(1, this.#host.clientWidth);
    this.#height = Math.max(1, this.#host.clientHeight);
    this.#renderer.setPixelRatio(this.#isLight ? 1 : Math.min(2, window.devicePixelRatio || 1));
    this.#renderer.setSize(this.#width, this.#height);
    this.#camera.aspect = this.#width / this.#height;
    this.#told = '';
    this.#jump();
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
    const part = isStill ? 1 : 1 - Math.exp(-seconds * 4.5);
    this.#hour += (this.#wantedHour - this.#hour) * (isStill ? 1 : Math.min(1, seconds * 2.5));
    this.#cover += (this.#wantedCover - this.#cover) * part;
    this.#under += (this.#wantedUnder - this.#under) * part;
    this.#camera.setViewOffset(this.#width, this.#height, this.#cover / 2, this.#under / 2, this.#width, this.#height);
    moveCamera(this.#camera, this.#now, this.#wanted(), part);
    this.#daylight.shine(this.#hour, this.#time, this.#now, 70);
    this.#fog.color.copy(shared.uHaze.value);
    this.#fog.near = this.#now.distance * 1.3;
    this.#fog.far = this.#now.distance * 1.5 + 90;
    for (const { one, mesh } of this.#copies) {
      one.at(this.#time, this.#isMeeting).forEach(({ x, y = 0, z, angle }, i) => {
        this.#turned.setFromAxisAngle(UP, -angle);
        mesh.setMatrixAt(i, this.#matrix.compose(this.#point.set(x, y, z), this.#turned, this.#size));
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    (this.#ring.material as MeshBasicMaterial).opacity = isStill ? 0.8 : 0.6 + Math.sin(this.#time * 2.4) * 0.25;
    this.#renderer.render(this.#scene, this.#camera);
    this.#tell();
  }
  #tell(): void {
    const { x, z, distance, turn, tilt } = this.#now;
    const key = [x, z, distance, turn, tilt, this.#cover, this.#under, this.#width, this.#height].map((value) => value.toFixed(2)).join();
    if (key === this.#told) return;
    this.#told = key;
    const spots = new Map<string, readonly [number, number]>();
    for (const [id, block] of Object.entries(this.#blocks)) {
      this.#point.set(block.x + block.width / 2, block.height + 0.3, block.z + block.depth / 2).project(this.#camera);
      if (this.#point.z < 1) spots.set(id, [((this.#point.x + 1) / 2) * this.#width, ((1 - this.#point.y) / 2) * this.#height]);
    }
    this.#options.onMove(spots, this.#width - this.#wantedCover, this.#height);
  }
}
