import { CLEAN, LAMP, LEAVES, Mesher, PLANKS, type Paint } from './mesher';

/** The things that stand or move in many copies. Pure white parts take the colour of the copy. Vehicles look east. */

const TINT = '#ffffff';
const DARK = '#23263a';
const RUBBER = { color: '#1d1f2e', kind: CLEAN } as const;
const WINDOW = { color: '#5b7f9b', kind: CLEAN } as const;
const FRONT = { color: '#fff0c0', kind: LAMP } as const;
const BACK = { color: '#ff3b2b', kind: LAMP } as const;
const paint = (color: string): Paint => ({ color, kind: CLEAN });

function lights(m: Mesher, front: number, back: number, y: number, half: number): void {
  for (const side of [-1, 1]) {
    m.box(front - 0.05, y, side * half - 0.17, front + 0.05, y + 0.2, side * half + 0.17, FRONT);
    m.box(back - 0.05, y + 0.05, side * half - 0.16, back + 0.05, y + 0.22, side * half + 0.16, BACK);
  }
}
const wheels = (m: Mesher, places: readonly number[], half: number, radius: number) =>
  places.forEach((x) => [-half, half].forEach((z) => {
    m.wheel(x, radius, z, radius, 0.26, RUBBER);
    m.wheel(x, radius, z + Math.sign(z) * 0.02, radius * 0.5, 0.27, paint('#c9cede'));
  }));

export function car(): Mesher {
  const m = new Mesher();
  m.box(-1.95, 0.34, -0.86, 1.95, 0.92, 0.86, paint(TINT), paint(TINT), true);
  m.taper(-1.45, 0.92, -0.8, 0.95, 1.5, 0.8, 0.3, WINDOW, paint(TINT));
  m.box(-2.02, 0.32, -0.8, -1.9, 0.56, 0.8, paint('#c9cede'));
  m.box(1.9, 0.32, -0.8, 2.02, 0.56, 0.8, paint('#c9cede'));
  wheels(m, [-1.22, 1.22], 0.8, 0.36);
  lights(m, 1.97, -1.97, 0.62, 0.6);
  return m;
}

export function van(): Mesher {
  const m = new Mesher();
  m.box(-2.4, 0.4, -0.98, 1.35, 2.35, 0.98, paint(TINT), paint('#f4efe6'), true);
  m.box(1.35, 0.4, -0.96, 2.35, 1.15, 0.96, paint(TINT), paint(TINT), true);
  m.quad([2.3, 1.15, 0.92], [2.3, 1.15, -0.92], [1.35, 2.25, -0.92], [1.35, 2.25, 0.92], WINDOW);
  m.triangle([1.35, 1.15, 0.93], [2.3, 1.15, 0.93], [1.35, 2.25, 0.93], WINDOW);
  m.triangle([2.3, 1.15, -0.93], [1.35, 1.15, -0.93], [1.35, 2.25, -0.93], WINDOW);
  for (const z of [-1, 1]) m.box(-2.1, 1.05, z * 0.99 - 0.02, 0.9, 1.45, z * 0.99 + 0.02, paint('#ffd02e'));
  wheels(m, [-1.5, 1.5], 0.92, 0.42);
  lights(m, 2.36, -2.41, 0.7, 0.7);
  return m;
}

export function bus(): Mesher {
  const m = new Mesher();
  m.box(-3.6, 0.42, -1.08, 3.6, 1.35, 1.08, paint(TINT), paint(TINT), true);
  m.box(-3.55, 1.35, -1.04, 3.55, 2.25, 1.04, WINDOW);
  for (let i = 0; i <= 6; i++) m.box(-3.6 + i * 1.18, 1.35, -1.08, -3.46 + i * 1.18, 2.25, 1.08, paint('#fff6e0'));
  m.box(-3.6, 2.25, -1.08, 3.6, 2.6, 1.08, paint('#fff6e0'), paint('#e6dccb'), true);
  m.box(-1.4, 2.6, -0.6, 0.6, 2.82, 0.6, paint('#c9cede'));
  wheels(m, [-2.4, 2.4], 1, 0.44);
  lights(m, 3.61, -3.61, 0.75, 0.75);
  return m;
}

/** A person of about 1.75 units. The coat takes the colour of the copy. */
function body(m: Mesher, y: number, sitting = false): void {
  const skin = paint('#d9a07a');
  const trousers = paint('#343a5e');
  if (sitting) {
    for (const z of [-0.12, 0.12]) m.box(-0.1, y - 0.55, z - 0.08, 0.34, y + 0.06, z + 0.08, trousers);
  } else {
    for (const z of [-0.12, 0.12]) {
      m.box(-0.1, y - 0.72, z - 0.09, 0.1, y + 0.05, z + 0.09, trousers);
      m.box(-0.1, y - 0.75, z - 0.09, 0.2, y - 0.62, z + 0.09, paint(DARK));
    }
  }
  m.taper(-0.17, y, -0.27, 0.17, y + 0.62, 0.27, 0.05, paint(TINT));
  for (const z of [-0.32, 0.32]) m.box(-0.08, y + 0.02, z - 0.07, 0.08, y + 0.57, z + 0.07, paint(TINT));
  m.ball(0.02, y + 0.84, 0, 0.19, 0.22, skin, 9, 6);
  m.ball(-0.04, y + 0.92, 0, 0.2, 0.18, paint('#4a3128'), 9, 5);
}

export function person(): Mesher {
  const m = new Mesher();
  body(m, 0.75);
  return m;
}

function bicycle(m: Mesher, z = 0): void {
  const frame = paint(TINT);
  for (const x of [-0.55, 0.55]) {
    m.wheel(x, 0.36, z, 0.36, 0.06, RUBBER, 'z', 14);
    m.wheel(x, 0.36, z, 0.26, 0.07, paint('#cfd6e6'), 'z', 14);
  }
  m.box(-0.5, 0.5, z - 0.03, 0.45, 0.57, z + 0.03, frame, frame, true);
  m.box(-0.2, 0.34, z - 0.03, -0.13, 0.92, z + 0.03, frame);
  m.box(0.4, 0.36, z - 0.03, 0.47, 1.02, z + 0.03, frame);
  m.box(-0.36, 0.9, z - 0.09, -0.02, 0.97, z + 0.09, paint(DARK));
  m.box(0.38, 1, z - 0.27, 0.46, 1.06, z + 0.27, paint(DARK));
}
export function bike(): Mesher {
  const m = new Mesher();
  bicycle(m);
  return m;
}
export function cyclist(): Mesher {
  const m = new Mesher();
  bicycle(m);
  body(m, 0.98, true);
  return m;
}

/** A street tree with a full crown. */
export function tree(): Mesher {
  const m = new Mesher();
  m.tube(0, 0, 0, 2.5, 0.2, 0.13, { color: '#7a5240' }, 7);
  const greens = ['#5da564', '#6fb56a', '#4b9459', '#7fc072'];
  const crowns = [[0, 3.4, 0, 1.35], [0.8, 2.9, 0.4, 0.95], [-0.75, 3, -0.3, 1], [0.1, 2.9, -0.85, 0.9], [-0.25, 3, 0.85, 0.92], [0.2, 4.2, 0.1, 0.95]] as const;
  crowns.forEach(([x, y, z, r], i) => m.ball(x, y, z, r, r * 0.88, { color: greens[i % 4]!, kind: LEAVES }, 9, 6));
  return m;
}
/** A slim one, for corners. */
export function cypress(): Mesher {
  const m = new Mesher();
  m.tube(0, 0, 0, 0.8, 0.14, 0.12, { color: '#7a5240' }, 6);
  m.ball(0, 2.9, 0, 0.72, 2.5, { color: '#3f8a5c', kind: LEAVES }, 9, 9);
  m.ball(0.12, 2.1, 0.1, 0.76, 1.6, { color: '#4d9a63', kind: LEAVES }, 9, 7);
  return m;
}

export function lamppost(): Mesher {
  const m = new Mesher();
  m.tube(0, 0, 0, 0.5, 0.17, 0.12, paint(DARK), 8);
  m.tube(0, 0, 0.5, 4.1, 0.07, 0.05, paint(DARK), 7);
  m.box(-0.5, 4.02, -0.04, 0.5, 4.1, 0.04, paint(DARK), paint(DARK), true);
  for (const x of [-0.5, 0.5]) {
    m.tube(x, 0, 3.5, 3.95, 0.11, 0.19, { color: '#fff1c4', kind: LAMP }, 8);
    m.tube(x, 0, 3.95, 4.15, 0.24, 0.05, paint(DARK), 8);
  }
  return m;
}

export function boat(): Mesher {
  const m = new Mesher();
  const hull = paint(TINT);
  // A hull that gets narrow at the front.
  m.quad([-2.2, 0, 0.75], [1, 0, 0.75], [1.2, 0.75, 0.95], [-2.3, 0.75, 0.95], hull);
  m.quad([1, 0, -0.75], [-2.2, 0, -0.75], [-2.3, 0.75, -0.95], [1.2, 0.75, -0.95], hull);
  m.quad([1, 0, 0.75], [2.4, 0.2, 0], [2.9, 0.85, 0], [1.2, 0.75, 0.95], hull);
  m.quad([2.4, 0.2, 0], [1, 0, -0.75], [1.2, 0.75, -0.95], [2.9, 0.85, 0], hull);
  m.quad([-2.2, 0, -0.75], [-2.2, 0, 0.75], [-2.3, 0.75, 0.95], [-2.3, 0.75, -0.95], hull);
  m.quad([-2.2, 0.55, 0.9], [1.2, 0.55, 0.9], [1.2, 0.55, -0.9], [-2.2, 0.55, -0.9], { color: '#c08a5a', kind: PLANKS });
  m.triangle([1.2, 0.6, 0.9], [2.8, 0.68, 0], [1.2, 0.6, -0.9], { color: '#c08a5a', kind: PLANKS });
  m.box(-1.5, 0.5, -0.6, 0.2, 1.5, 0.6, paint('#fff6e0'));
  m.box(-1.2, 0.95, -0.62, -0.1, 1.3, 0.62, WINDOW);
  m.box(-1.65, 1.5, -0.72, 0.35, 1.62, 0.72, hull, hull, true);
  m.tube(0.7, 0, 0.6, 3.1, 0.05, 0.04, paint(DARK), 6);
  m.triangle([0.75, 3, 0], [0.75, 2.55, 0], [1.5, 2.78, 0], paint('#ffd02e'));
  m.triangle([0.75, 3, 0], [1.5, 2.78, 0], [0.75, 2.55, 0], paint('#ffd02e'));
  return m;
}

/** A request: a yellow envelope, the same from both sides. */
export function letter(): Mesher {
  const m = new Mesher();
  const line = paint('#12163a');
  m.box(-1.02, -0.7, -0.07, 1.02, 0.7, 0.07, line, line, true);
  m.box(-0.94, -0.62, -0.1, 0.94, 0.62, 0.1, paint('#ffd02e'), paint('#ffd02e'), true);
  for (const z of [-0.12, 0.12]) for (const side of [-1, 1]) {
    const corners = [[side * 0.94, 0.62, z], [side * 0.94, 0.5, z], [0, -0.16, z], [0, -0.04, z]] as const;
    // Both ways around, so it is there from every side.
    m.quad(corners[0], corners[1], corners[2], corners[3], line);
    m.quad(corners[0], corners[3], corners[2], corners[1], line);
  }
  return m;
}
