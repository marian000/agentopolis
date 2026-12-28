import type { ReactNode } from 'react';
import { place } from '../../map/district';
import { Box, Face, Flat, palette, Shadow, Tree, VehicleShape } from '../frank/shapes';

const INK = '#12163A';
/** Where the two shops stand, and the readers next to them or between them. */
const MIDDLE = 4.55;

const Sign = ({ x, y, z, width, children }: { x: number; y: number; z: number; width: number; children: ReactNode }) => {
  const at = place(x, y, z);
  return (
    <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`}>
      <rect x={-width / 2} y="-20" width={width} height="40" rx="14" fill="#fff" />
      <text y="7" textAnchor="middle" fontSize="22" fontWeight="700" fill={INK}>{children}</text>
    </g>
  );
};

function Reader({ x, small = false }: { x: number; small?: boolean }) {
  const w = small ? 0.75 : 1.2;
  return (
    <g>
      <Shadow area={[x, 0.45, x + w, 1.35]} />
      <Box area={[x, 0.45, x + w, 1.35]} height={small ? 30 : 40} colors={palette.sky} />
      <Box area={[x + 0.14, 0.6, x + w - 0.14, 1.2]} height={16} colors={palette.navy} base={small ? 30 : 40} />
      <Face at={[[x + 0.16, 1.35, 11], [x + w - 0.16, 1.35, 11], [x + w - 0.16, 1.35, 24], [x + 0.16, 1.35, 24]]} fill={INK} />
      <Face at={[[x + 0.28, 1.35, 2], [x + w - 0.28, 1.35, 2], [x + w - 0.28, 1.35, 18], [x + 0.28, 1.35, 18]]} fill="#fff" />
    </g>
  );
}

const Belt = ({ from, to }: { from: number; to: number }) => <Box area={[from, 0.82, to, 1]} height={7} colors={palette.yellow} base={4} />;

/** Nora's shop, Frank's garage, and one reader for both or one for each. What is still Nora's lies on the way to Frank. */
export function Street({ split, slips, password }: { split: boolean | null; slips: boolean; password: boolean }) {
  const parcel = (x: number, z: number) => {
    const at = place(x, 1.18, z);
    return `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`;
  };
  return (
    <svg className="twice-street" viewBox="440 -22 800 512" role="img" aria-label={split ? 'Nora’s shop and Frank’s garage, each with its own reader' : 'Nora’s shop and Frank’s garage, with one reader between them'}>
      <Face at={[[0, 2.6, 0], [10, 2.6, 0], [10, 2.6, -18], [0, 2.6, -18]]} fill="#9FB2E4" />
      <Face at={[[10, 0, 0], [10, 2.6, 0], [10, 2.6, -18], [10, 0, -18]]} fill="#8BA0D8" />
      <Flat area={[0, 0, 10, 2.6]} fill="#C4E8C9" />
      <Flat area={[0.2, 1.7, 9.8, 2.2]} fill="#FFF8E3" />
      <Shadow area={[0.6, 0.35, 2.5, 1.4]} />
      <Box area={[0.6, 0.35, 2.5, 1.4]} height={56} colors={palette.violet} windows="#FFF1C2" />
      <Face at={[[0.55, 1.45, 45], [2.55, 1.45, 45], [2.55, 1.45, 56], [0.55, 1.45, 56]]} fill="#fff" />
      <Tree x={3.6} y={0.2} />
      {split ? (
        <>
          <Belt from={2.55} to={2.95} />
          <Reader x={2.95} small />
          <Reader x={5.55} small />
          <Belt from={6.3} to={6.7} />
        </>
      ) : (
        <>
          <Belt from={2.55} to={MIDDLE - 0.35} />
          <Reader x={MIDDLE - 0.35} />
          {split === null ? <Flat area={[5.4, 0.82, 6.7, 1]} fill="#fff" z={4} opacity={0.8} /> : <Belt from={5.4} to={6.7} />}
        </>
      )}
      <Shadow area={[6.7, 0.3, 9.3, 1.4]} />
      <Box area={[6.7, 0.3, 9.3, 1.4]} height={46} colors={palette.steel} />
      {[0, 1, 2].map((i) => {
        const a = 6.82 + i * 0.84;
        return (
          <g key={i}>
            <Face at={[[a, 1.4, 0], [a + 0.68, 1.4, 0], [a + 0.68, 1.4, 31], [a, 1.4, 31]]} fill={INK} />
            <Face at={[[a, 1.4, 23], [a + 0.68, 1.4, 23], [a + 0.68, 1.4, 31], [a, 1.4, 31]]} fill="#5C6BB5" />
          </g>
        );
      })}
      <Face at={[[6.7, 1.4, 35], [9.3, 1.4, 35], [9.3, 1.4, 42], [6.7, 1.4, 42]]} fill="#FF5D47" />
      <Tree x={9.75} y={0.6} />
      {slips && (
        <g transform={parcel(split ? 5 : 5.75, 22)}>
          <path d="M-13 -17l22 -6 6 26 -22 6z" fill="#fff" stroke={INK} strokeWidth="2" />
          <path d="M-7 -11l13 -4M-5 -4l13 -4M-4 3l9 -3" stroke="#7A4BD6" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {password && (
        <g transform={parcel(split ? 5.35 : 6.2, 20)}>
          <circle r="9" fill="#FFD02E" stroke={INK} strokeWidth="2" />
          <circle r="3" fill={INK} />
          <path d="M8 4l17 9m-6 -3l-3 6m9 -3l-3 6" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {([['truck-easy', 1.6], ['car-red', 7.9]] as const).map(([look, x]) => {
        const at = place(x, 1.95);
        const zero = place(0, 0);
        return <g key={look} transform={`translate(${at.x - zero.x} ${at.y - zero.y})`}><VehicleShape look={look} along="x" /></g>;
      })}
      <Sign x={1.55} y={0.85} z={98} width={164}>Nora’s Bikes</Sign>
      <Sign x={8} y={0.85} z={84} width={240}>Frank’s Garage</Sign>
      {!split && <Sign x={4.8} y={0.85} z={92} width={140}>The reader</Sign>}
    </svg>
  );
}
