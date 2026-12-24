import type { CSSProperties } from 'react';
import { countsAt, papersAt, spots, type Paper } from '../../map/holiday';
import { place } from '../../map/district';
import { GARAGE, percentInGarage } from '../../map/morning';
import type { DayResult, Sort, Trouble } from '../../sim/holiday';
import { Box, Face, Flat, palette, Shadow } from '../frank/shapes';
import { at, Back, Figure, Left, Phone } from '../morning/Garage';

const INK = '#12163A';
const HIGH = 104;
const DEEP = 5.6;

const room = (
  <>
    <Face at={[[0, DEEP], [10, DEEP], [10, DEEP, -22], [0, DEEP, -22]]} fill="#9FB2E4" />
    <Face at={[[10, 0], [10, DEEP], [10, DEEP, -22], [10, 0, -22]]} fill="#8BA0D8" />
    <Flat area={[0, 0, 10, DEEP]} fill="#E9EEFF" />
    <Flat area={[3.7, 1.9, 9.1, 4.3]} fill="#D9C2FF" />
    <Left y={[0, DEEP]} z={[0, HIGH]} fill="#C9D6F8" />
    <Back x={[0, 10]} z={[0, HIGH]} fill="#DCE4FA" />
    <Back x={[0, 10]} z={[HIGH, HIGH + 8]} fill={INK} />
    <Left y={[0, DEEP]} z={[HIGH, HIGH + 8]} fill="#2A3266" />
    {/* The door with its letter box */}
    <Left y={[3.8, 4.9]} z={[0, 84]} fill="#FF5D47" />
    <Left y={[4.05, 4.65]} z={[42, 50]} fill={INK} />
    <Left y={[1.1, 2.7]} z={[42, 86]} fill="#BFE4FF" />
    <Left y={[1.86, 1.94]} z={[42, 86]} fill="#fff" />
    {/* A picture of the lake, over the desk of the player */}
    <Back x={[6.1, 7.4]} z={[52, 92]} fill="#fff" />
    <Back x={[6.2, 7.3]} z={[56, 88]} fill="#BFE4FF" />
    <Back x={[6.2, 7.3]} z={[56, 68]} fill="#3E93C9" />
    <Back x={[6.5, 6.85]} z={[66, 71]} fill="#FF5D47" />
  </>
);

const system = (
  <>
    <Shadow area={[1.9, 0.6, 3.5, 1.3]} />
    <Box area={[1.9, 0.6, 3.5, 1.4]} height={34} colors={palette.white} />
    <Box area={[2.05, 0.7, 3.35, 0.82]} height={44} colors={palette.navy} base={36} />
    <Face at={[[2.13, 0.82, 41], [3.27, 0.82, 41], [3.27, 0.82, 76], [2.13, 0.82, 76]]} fill="#FFD02E" />
    <Face at={[[2.28, 0.82, 64], [2.95, 0.82, 64], [2.95, 0.82, 69], [2.28, 0.82, 69]]} fill={INK} />
    <Face at={[[2.28, 0.82, 53], [3.1, 0.82, 53], [3.1, 0.82, 58], [2.28, 0.82, 58]]} fill={INK} />
  </>
);

const deskAt = (x: number, colors: readonly [string, string, string]) => (
  <>
    <Shadow area={[x, 2.75, x + 1.9, 3.55]} />
    <Box area={[x, 2.75, x + 1.9, 3.55]} height={32} colors={colors} />
  </>
);
const samDesk = deskAt(4.25, ['#fff', '#A97BFF', '#7A4BD6']);
const yourDesk = deskAt(6.95, ['#fff', '#4B6BFF', '#2A44C9']);

const outBox = (
  <>
    <Shadow area={[8.6, 0.5, 9.6, 1.3]} />
    <Box area={[8.6, 0.5, 9.6, 1.3]} height={28} colors={palette.green} />
  </>
);
const phoneTable = (
  <>
    <Shadow area={[2.5, 4.45, 3.7, 5.15]} />
    <Box area={[2.5, 4.45, 3.7, 5.15]} height={28} colors={palette.yellow} />
    <Phone x={3.45} y={4.65} z={28} />
  </>
);

const sam = (
  <Figure shirt="#17805A" skin="#D9A066">
    <path d="M-12 -59q0 -14 12 -14t12 14q-6 -6 -12 -6t-12 6z" fill="#7A2E12" />
    <path d="M-13 -57q0 -17 13 -17t13 17" fill="none" stroke={INK} strokeWidth="2.5" />
    <rect x="-16" y="-62" width="5" height="10" rx="2.5" fill={INK} />
  </Figure>
);
const you = (
  <Figure shirt="#2B50F2">
    <path d="M-13 -60q1 -14 13 -14t13 14z" fill="#FFD02E" />
    <rect x="-14" y="-62" width="28" height="4" rx="2" fill="#E0A800" />
  </Figure>
);
const chair = (
  <>
    <Box area={[7.6, 2.05, 8.1, 2.45]} height={14} colors={palette.sky} />
    <Box area={[7.6, 2.05, 8.1, 2.12]} height={38} colors={palette.sky} />
  </>
);

const paperColors: Readonly<Record<Sort, readonly [string, string, string]>> = {
  clear: ['#fff', '#C9CFEE', '#9FA9D8'],
  unclear: ['#FFD02E', '#E0A800', '#B88900'],
  money: ['#7FDDB0', '#2FB57E', '#17805A'],
};
const BAD = ['#FF5D47', '#C93A2B', '#8F2318'] as const;
const zero = place(0, 0);

/** One request on paper. It slides to its next place by itself, see `.papers` in the styles. */
function Sheet({ spot: [x, y, z], colors }: { spot: Paper['at']; colors: readonly [string, string, string] }) {
  const to = place(x, y, z);
  return (
    <g style={{ transform: `translate(${(to.x - zero.x).toFixed(1)}px, ${(to.y - zero.y).toFixed(1)}px)` }}>
      <Box area={[0, 0, 0.62, 0.4]} height={3} colors={colors} />
    </g>
  );
}

const signColors: Readonly<Record<Trouble, string>> = { prices: '#FFD02E', rush: '#FF5D47', trick: '#A97BFF' };

export interface OfficeProps {
  day: DayResult | null;
  /** Steps of the day that are over. */
  now: number;
  /** Milliseconds for one step. */
  pace: number;
  /** The player is still in the office. */
  isHere?: boolean;
  hasSam: boolean;
  /** Papers on the desk of the player from the days before. */
  waiting?: number;
  /** Show which answers were wrong. Nobody sees that from the door. */
  isKnown?: boolean;
  sign?: { trouble: Trouble; name: string } | null;
}

/** The office of the player, with every request of one day. */
export function Office({ day, now, pace, isHere = false, hasSam, waiting = 0, isKnown = false, sign }: OfficeProps) {
  const papers = day ? papersAt(day, now, { isHere, waiting }) : [];
  const counts = day && countsAt(day, now, papers);
  const label = (x: number, y: number, z: number, text: string, tone = '') => <span className={`garage-label ${tone}`} style={percentInGarage(x, y, z)}>{text}</span>;
  return (
    <div className="garage holiday-office">
      <div className="garage-stage">
        <svg
          viewBox={`${GARAGE.x} ${GARAGE.y} ${GARAGE.width} ${GARAGE.height}`}
          role="img"
          aria-label={isHere ? 'Your office: the system, an empty desk, and you at your own desk.' : hasSam ? 'Your office: the system, Sam at a desk, and your own empty chair.' : 'Your office: the system, an empty desk, and your own empty chair.'}
        >
          {room}
          {sign && <Back x={[4.4, 5.7]} z={[44, 92]} fill={signColors[sign.trouble]} />}
          {sign && [80, 70, 60].map((z, i) => <Back key={z} x={[4.6, 5.5 - i * 0.2]} z={[z, z + 4]} fill={INK} />)}
          {system}
          {outBox}
          {chair}
          {hasSam && <g transform={at(5.2, 2.2)}>{sam}</g>}
          {isHere && <g transform={at(7.85, 2.3)}>{you}</g>}
          {samDesk}
          {yourDesk}
          {phoneTable}
          <g className="papers" style={{ '--pace': `${pace}ms` } as CSSProperties}>
            {Array.from({ length: waiting }, (_, i) => <Sheet key={`w${i}`} spot={[spots.you[0], spots.you[1], spots.you[2] + i * 4]} colors={paperColors.unclear} />)}
            {papers.map((paper, i) => {
              const { task, fate } = day!.done[i]!;
              const isBad = isKnown && paper.isDone && (fate === 'wrong' || fate === 'stolen');
              return <Sheet key={i} spot={paper.at} colors={isBad ? BAD : paperColors[task.sort]} />;
            })}
          </g>
        </svg>
        {label(2.6, 0.7, 92, 'The system')}
        {sign && label(5.05, 0, 96, sign.name, 'new')}
        {hasSam && label(5.2, 3.6, -34, counts ? `Sam ${counts.minutes} of ${day!.minutes} min` : 'Sam', 'dark')}
        {label(7.9, 3.6, -34, isHere ? 'You, today' : counts && counts.you + waiting > 0 ? `Waits for you: ${counts.you + waiting}` : 'Your desk', !isHere && counts && counts.you + waiting > 0 ? 'new' : '')}
        {label(9.5, 1.7, -14, counts ? `Sent: ${counts.out}` : 'Sent')}
        {(counts?.shop ?? 0) > 0 && label(3.1, 5.15, -36, `The shop: ${counts!.shop}`)}
        {(counts?.left ?? 0) > 0 && label(4.4, 3.6, 96, `Not done: ${counts!.left}`, 'new')}
      </div>
    </div>
  );
}
