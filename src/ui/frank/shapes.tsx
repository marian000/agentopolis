import { useId, type ReactNode } from 'react';
import { FRAME, place, type Look } from '../../map/district';

/** Simple isometric shapes as SVG. Corners are [x, y, z]: tiles, tiles, pixels. */
type Corner = readonly [number, number, number?];

const points = (corners: readonly Corner[]) =>
  corners.map(([x, y, z]) => place(x, y, z)).map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

export function Face({ at, fill, opacity }: { at: readonly Corner[]; fill: string; opacity?: number }) {
  return <polygon points={points(at)} fill={fill} opacity={opacity} />;
}

type Area = readonly [x0: number, y0: number, x1: number, y1: number];
type Colors = readonly [top: string, left: string, right: string];

export const palette = {
  white: ['#FFFFFF', '#F1F3FF', '#C9CFEE'],
  yellow: ['#FFE48A', '#FFD02E', '#E0A800'],
  red: ['#FF9A8A', '#FF5D47', '#C93A2B'],
  violet: ['#D9C2FF', '#A97BFF', '#7A4BD6'],
  blue: ['#7C96FF', '#4B6BFF', '#2A44C9'],
  green: ['#7FDDB0', '#2FB57E', '#17805A'],
  sky: ['#BFE4FF', '#7CC6F5', '#3E93C9'],
  navy: ['#3A4380', '#2A3266', '#1B214B'],
  steel: ['#D3DCFA', '#EDF0FF', '#B4BEEA'],
  glass: ['#FFFFFF', '#DDF3FF', '#A9DDF5'],
} as const satisfies Record<string, Colors>;

export const Flat = ({ area: [x0, y0, x1, y1], fill, z = 0, opacity }: { area: Area; fill: string; z?: number; opacity?: number }) => (
  <Face at={[[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]} fill={fill} opacity={opacity} />
);

export function Box({ area: [x0, y0, x1, y1], height, colors, base = 0, windows, rows = 1 }: {
  area: Area;
  height: number;
  colors: Colors;
  base?: number;
  windows?: string;
  rows?: number;
}) {
  const top = base + height;
  const holes: ReactNode[] = [];
  if (windows) {
    const side = (from: number, to: number, corner: (at: number, z: number) => Corner, name: string) => {
      const count = Math.max(1, Math.round((to - from) / 0.36));
      for (let row = 0; row < rows; row++) {
        const [low, high] = [base + (height * (row + 0.28)) / rows, base + (height * (row + 0.74)) / rows];
        for (let i = 0; i < count; i++) {
          const [a, b] = [from + ((to - from) * (i + 0.22)) / count, from + ((to - from) * (i + 0.78)) / count];
          holes.push(<Face key={`${name}${row}-${i}`} at={[corner(a, low), corner(b, low), corner(b, high), corner(a, high)]} fill={windows} />);
        }
      }
    };
    side(x0, x1, (x, z) => [x, y1, z], 'left');
    side(y0, y1, (y, z) => [x1, y, z], 'right');
  }
  return (
    <>
      <Face at={[[x0, y1, base], [x1, y1, base], [x1, y1, top], [x0, y1, top]]} fill={colors[1]} />
      <Face at={[[x1, y0, base], [x1, y1, base], [x1, y1, top], [x1, y0, top]]} fill={colors[2]} />
      <Face at={[[x0, y0, top], [x1, y0, top], [x1, y1, top], [x0, y1, top]]} fill={colors[0]} />
      {holes}
    </>
  );
}

export const Shadow = ({ area: [x0, y0, x1, y1] }: { area: Area }) => (
  <Flat area={[x0 + 0.05, y0 - 0.05, x1 + 0.35, y1 + 0.08]} fill="#12163A" opacity={0.12} />
);

export function Tree({ x, y }: { x: number; y: number }) {
  const at = place(x, y);
  return (
    <g transform={`translate(${at.x} ${at.y})`}>
      <ellipse cx="8" cy="2" rx="15" ry="6" fill="#12163A" opacity=".12" />
      <rect x="-2" y="-15" width="4" height="15" fill="#7A4B2E" />
      <circle cy="-23" r="14" fill="#4FB286" />
      <circle cx="-4" cy="-27" r="8" fill="#7FD0A8" />
    </g>
  );
}

export function House({ x, y, colors }: { x: number; y: number; colors: Colors }) {
  const [w, d, h, r] = [0.62, 0.5, 17, 15];
  const m = y + d / 2;
  return (
    <>
      <Shadow area={[x, y, x + w, y + d]} />
      <Box area={[x, y, x + w, y + d]} height={h} colors={palette.white} />
      <Face at={[[x, y, h], [x + w, y, h], [x + w, m, h + r], [x, m, h + r]]} fill={colors[2]} />
      <Face at={[[x + w, y, h], [x + w, y + d, h], [x + w, m, h + r]]} fill="#C9CFEE" />
      <Face at={[[x - 0.04, y + d + 0.04, h - 2], [x + w + 0.04, y + d + 0.04, h - 2], [x + w + 0.04, m, h + r], [x - 0.04, m, h + r]]} fill={colors[1]} />
      <Face at={[[x + 0.12, y + d, 0], [x + 0.27, y + d, 0], [x + 0.27, y + d, 11], [x + 0.12, y + d, 11]]} fill="#12163A" />
      <Face at={[[x + 0.38, y + d, 5], [x + 0.52, y + d, 5], [x + 0.52, y + d, 11], [x + 0.38, y + d, 11]]} fill="#FFD02E" />
    </>
  );
}

export function Pond({ x, y }: { x: number; y: number }) {
  const at = place(x, y);
  return (
    <g transform={`translate(${at.x} ${at.y})`}>
      <ellipse rx="52" ry="24" fill="#A5D9B0" />
      <ellipse cy="1" rx="45" ry="19" fill="#8FD3FF" />
      <ellipse cx="-10" cy="-4" rx="18" ry="5" fill="#C9ECFF" />
    </g>
  );
}

const lookColors: Readonly<Record<Look, Colors>> = {
  'car-red': palette.red,
  'car-blue': palette.blue,
  'car-green': palette.green,
  'car-violet': palette.violet,
  'truck-easy': palette.yellow,
  'truck-hard': palette.red,
};

/** Drawn around tile 0, 0. The caller moves it. */
export function VehicleShape({ look, along }: { look: Look; along: 'x' | 'y' }) {
  const area = (x0: number, y0: number, x1: number, y1: number): Area => (along === 'x' ? [x0, y0, x1, y1] : [y0, x0, y1, x1]);
  const colors = lookColors[look];
  if (look.startsWith('truck')) {
    return (
      <>
        <Flat area={area(-0.24, -0.13, 0.36, 0.17)} fill="#12163A" opacity={0.15} />
        <Box area={area(-0.26, -0.13, 0.1, 0.13)} height={18} colors={colors} base={3} />
        <Box area={area(0.11, -0.11, 0.26, 0.11)} height={12} colors={palette.white} base={3} />
      </>
    );
  }
  return (
    <>
      <Flat area={area(-0.24, -0.15, 0.36, 0.19)} fill="#12163A" opacity={0.15} />
      <Box area={area(-0.26, -0.15, 0.26, 0.15)} height={11} colors={colors} base={3} />
      <Box area={area(-0.14, -0.11, 0.15, 0.11)} height={9} colors={palette.glass} base={14} />
    </>
  );
}

/** The ground, the main road and everything that is the same on all three days. */
export function Island({ sideRoads }: { sideRoads: readonly number[] }) {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D2EFD2" />
          <stop offset="1" stopColor="#B7DFC2" />
        </linearGradient>
      </defs>
      <Face at={[[0, 6, -34], [10, 6, -34], [10, 6, -50], [0, 6, -50]]} fill="#9FB2E4" opacity={0.55} />
      <Face at={[[10, 0, -34], [10, 6, -34], [10, 6, -50], [10, 0, -50]]} fill="#8BA0D8" opacity={0.55} />
      <Face at={[[0, 6], [10, 6], [10, 6, -24], [0, 6, -24]]} fill="#E9C98F" />
      <Face at={[[10, 0], [10, 6], [10, 6, -24], [10, 0, -24]]} fill="#CFA565" />
      <Flat area={[0, 0, 10, 6]} fill={`url(#${id})`} />
      <Flat area={[0, 2.95, 10, 3.9]} fill="#FFF8E3" />
      {sideRoads.map((x) => (
        <Flat key={x} area={[x - 0.32, 2.15, x + 0.32, 2.96]} fill="#FFF8E3" />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <Flat key={i} area={[0.2 + i * 0.7, 3.39, 0.5 + i * 0.7, 3.45]} fill="#D8C99A" />
      ))}
    </>
  );
}

export const frameBox = `${FRAME.x} ${FRAME.y} ${FRAME.width} ${FRAME.height}`;
