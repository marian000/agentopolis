import type { ReactNode } from 'react';
import { place } from '../../map/district';
import { GARAGE, garageAt, isBehindDesk, percentInGarage } from '../../map/morning';
import type { Person, Problem, Trip } from '../../sim/morning';
import { tripInfo } from '../../levels/morning';
import { Box, Face, Flat, palette, Shadow } from '../frank/shapes';

const INK = '#12163A';
const HIGH = 112;
const DEEP = 5.6;
const DESK = { left: 1.2, right: 2.9 };

/** A rectangle on the back wall, or on the left one. */
export const Back = ({ x, z, fill }: { x: readonly [number, number]; z: readonly [number, number]; fill: string }) => (
  <Face at={[[x[0], 0, z[0]], [x[1], 0, z[0]], [x[1], 0, z[1]], [x[0], 0, z[1]]]} fill={fill} />
);
export const Left = ({ y, z, fill }: { y: readonly [number, number]; z: readonly [number, number]; fill: string }) => (
  <Face at={[[0, y[0], z[0]], [0, y[1], z[0]], [0, y[1], z[1]], [0, y[0], z[1]]]} fill={fill} />
);

export const at = (x: number, y: number, z = 0) => {
  const spot = place(x, y, z);
  return `translate(${spot.x.toFixed(1)} ${spot.y.toFixed(1)})`;
};

function Car({ x, y, z, colors }: { x: number; y: number; z: number; colors: typeof palette.red | typeof palette.green }) {
  return (
    <>
      <Box area={[x, y, x + 1.7, y + 0.86]} height={22} colors={colors} base={z} />
      <Box area={[x + 0.38, y + 0.08, x + 1.4, y + 0.78]} height={19} colors={palette.glass} base={z + 22} />
      {[0.35, 1.35].map((wheel) => (
        <g key={wheel} transform={at(x + wheel, y + 0.86, z)}>
          <ellipse rx="10" ry="12" fill={INK} />
          <ellipse rx="4" ry="5" fill="#C9CFEE" />
        </g>
      ))}
    </>
  );
}

/** Seen from the front, standing at 0, 0. */
export function Figure({ shirt, skin = '#F0B88A', children }: { shirt: string; skin?: string; children: ReactNode }) {
  return (
    <>
      <ellipse cy="2" rx="17" ry="7" fill={INK} opacity=".16" />
      <rect x="-9" y="-20" width="7" height="21" rx="3" fill="#2A3266" />
      <rect x="2" y="-20" width="7" height="21" rx="3" fill="#2A3266" />
      <rect x="-13" y="-47" width="26" height="31" rx="10" fill={shirt} />
      <circle cy="-58" r="12" fill={skin} />
      <circle cx="-4" cy="-57" r="1.7" fill={INK} />
      <circle cx="4" cy="-57" r="1.7" fill={INK} />
      {children}
    </>
  );
}

export const dana = (
  <Figure shirt="#7A4BD6">
    <path d="M-13 -55q-2 -19 13 -19t13 19q-5 -9 -13 -9t-13 9z" fill="#5A3420" />
    <rect x="4" y="-38" width="13" height="16" rx="2" fill="#fff" stroke={INK} strokeWidth="1.5" />
  </Figure>
);
export const gus = (
  <Figure shirt="#E0701A" skin="#C98A5E">
    <path d="M-13 -60q1 -14 13 -14t13 14z" fill="#2B50F2" />
    <rect x="-14" y="-62" width="28" height="4" rx="2" fill="#1B37B5" />
  </Figure>
);
export const customer = (
  <Figure shirt="#17805A">
    <path d="M-12 -59q2 -13 12 -13t12 13z" fill={INK} />
  </Figure>
);

const CALENDAR_FREE = [0, 2, 5, 6, 7];

export const room = (
  <>
    <Face at={[[0, DEEP], [10, DEEP], [10, DEEP, -22], [0, DEEP, -22]]} fill="#9FB2E4" />
    <Face at={[[10, 0], [10, DEEP], [10, DEEP, -22], [10, 0, -22]]} fill="#8BA0D8" />
    <Flat area={[0, 0, 4.4, DEEP]} fill="#FFF3CF" />
    <Flat area={[4.4, 0, 10, DEEP]} fill="#DCE4FA" />
    <Left y={[0, DEEP]} z={[0, HIGH]} fill="#FFE9A6" />
    <Back x={[0, 4.4]} z={[0, HIGH]} fill="#FFF3CF" />
    <Back x={[4.4, 10]} z={[0, HIGH]} fill="#C9D6F8" />
    <Back x={[0, 10]} z={[HIGH, HIGH + 8]} fill={INK} />
    <Left y={[0, DEEP]} z={[HIGH, HIGH + 8]} fill="#2A3266" />
    {/* A window and the door */}
    <Left y={[1, 2.6]} z={[46, 90]} fill="#BFE4FF" />
    <Left y={[1.74, 1.84]} z={[46, 90]} fill="#fff" />
    <Left y={[4.2, 5.2]} z={[0, 86]} fill="#FF5D47" />
    <Left y={[4.35, 5.05]} z={[40, 78]} fill="#FFD9D2" />
    {/* The calendar behind the desk */}
    <Back x={[1.2, 2.9]} z={[44, 94]} fill="#fff" />
    <Back x={[1.2, 2.9]} z={[84, 94]} fill="#2B50F2" />
    {Array.from({ length: 8 }, (_, i) => (
      <Back key={i} x={[1.3 + i * 0.19, 1.45 + i * 0.19]} z={[52, 76]} fill={CALENDAR_FREE.includes(i) ? '#7FDDB0' : '#C9CFEE'} />
    ))}
    {/* The sheet on the wall of the workshop, and tools */}
    <Back x={[8.2, 9.3]} z={[38, 92]} fill="#FFFDF0" />
    {Array.from({ length: 5 }, (_, i) => (
      <g key={i}>
        <Back x={[8.3, 8.75 + 0.09 * (i % 3)]} z={[82 - i * 9, 85 - i * 9]} fill="#4A5380" />
        <Back x={[9, 9.18]} z={[82 - i * 9, 85 - i * 9]} fill="#C93A2B" />
      </g>
    ))}
    {['#FF5D47', '#FFD02E', INK, '#7A4BD6'].map((fill, i) => (
      <Back key={fill} x={[5 + i * 0.35, 5.12 + i * 0.35]} z={[56, 84 - (i % 2) * 8]} fill={fill} />
    ))}
    <Back x={[4.9, 6.4]} z={[50, 54]} fill="#7A4B2E" />
    <Shadow area={[6.4, 0.75, 8.1, 1.61]} />
    <Car x={6.4} y={0.75} z={8} colors={palette.green} />
  </>
);

export function Phone({ x, y, z }: { x: number; y: number; z: number }) {
  return (
    <g transform={at(x, y, z)}>
      <rect x="-13" y="-10" width="26" height="11" rx="4" fill="#FF5D47" />
      <rect x="-15" y="-16" width="30" height="7" rx="3.5" fill="#C93A2B" />
    </g>
  );
}

const phoneAt = place(2.5, 2.5, 34);
/** The desk without its phone, which can move. */
export const desk = (
  <>
    <Shadow area={[DESK.left, 2.15, DESK.right, 2.8]} />
    <Box area={[DESK.left, 2.15, DESK.right, 2.8]} height={34} colors={['#fff', '#A97BFF', '#7A4BD6']} />
    <Box area={[1.35, 2.3, 1.75, 2.55]} height={16} colors={palette.navy} base={34} />
  </>
);
export const wallAndChairs = (
  <>
    <Box area={[4.34, 0, 4.46, 3.3]} height={30} colors={palette.white} />
    {[2.9, 3.5].map((y) => (
      <g key={y}>
        <Box area={[0.35, y, 0.75, y + 0.4]} height={12} colors={palette.sky} />
        <Box area={[0.35, y, 0.42, y + 0.4]} height={28} colors={palette.sky} />
      </g>
    ))}
  </>
);
export const lift = (
  <>
    <Shadow area={[6.9, 2.6, 8.7, 3.5]} />
    {[7, 8.4].map((x) => <Box key={x} area={[x, 2.7, x + 0.14, 2.84]} height={56} colors={palette.navy} />)}
    <Car x={6.9} y={2.62} z={34} colors={palette.red} />
    {[7, 8.4].map((x) => <Box key={x} area={[x, 3.44, x + 0.14, 3.58]} height={34} colors={palette.navy} />)}
  </>
);
export const toolbox = (
  <>
    <Box area={[9, 3.9, 9.6, 4.5]} height={26} colors={palette.red} />
    <Box area={[9.05, 3.95, 9.55, 4.45]} height={5} colors={['#FFD02E', '#E0A800', '#B98A00']} base={26} />
  </>
);

/** The garage at one minute of the morning. A click on somebody follows them. */
export function Garage({ problem, trips, time, hasSystem = false, onFollow }: {
  problem: Problem;
  trips: readonly Trip[];
  time: number;
  /** Is the new system on the desk? */
  hasSystem?: boolean;
  onFollow?: (person: Person) => void;
}) {
  const now = garageAt(problem, trips, time);
  const { at: spot, doing, trip, waited } = now.dana;
  const isBack = isBehindDesk(spot);
  // The buttons below do the same for the keyboard.
  const follow = (person: Person) => (onFollow ? { onClick: () => onFollow(person), className: 'can-follow' } : {});
  const walker = <g transform={at(...spot)} {...follow('dana')}>{dana}</g>;
  return (
    <div className="garage">
      <div className="garage-stage">
        <svg viewBox={`${GARAGE.x} ${GARAGE.y} ${GARAGE.width} ${GARAGE.height}`} role="img" aria-label="Inside the garage. Dana works at the front desk, Gus works under a car in the workshop. A calendar hangs behind the desk, and Gus keeps his own sheet on the workshop wall.">
          {room}
          {isBack && walker}
          {desk}
          <Phone x={2.5} y={2.5} z={34} />
          {now.ringing && <path d={`M${phoneAt.x - 24} ${phoneAt.y - 22}q-7 -9 0 -18M${phoneAt.x + 24} ${phoneAt.y - 22}q7 -9 0 -18`} fill="none" stroke="#B3261E" strokeWidth="4" strokeLinecap="round" />}
          {hasSystem && <Box area={[1.87, 2.26, 2.12, 2.48]} height={20} colors={palette.green} base={34} />}
          {wallAndChairs}
          {now.customer && (
            <g transform={at(...now.customer.at)} {...follow('customers')}>
              {customer}
              {now.customer.angry && (
                <>
                  <circle cy="-92" r="15" fill="#FF5D47" />
                  <path d="M0 -100v9M0 -85v1" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
                </>
              )}
            </g>
          )}
          {lift}
          <g transform={at(7.35, 4.45)} {...follow('gus')}>
            {gus}
            {doing !== 'talk' && (
              <>
                <path d="M12 -34l15 -13" stroke="#8A93BE" strokeWidth="5" strokeLinecap="round" />
                <circle cx="29" cy="-49" r="6" fill="none" stroke="#8A93BE" strokeWidth="4" />
              </>
            )}
          </g>
          {toolbox}
          {!isBack && walker}
        </svg>
        <span className="garage-label" style={percentInGarage(1.7, 5.1)}>Front desk</span>
        <span className="garage-label" style={percentInGarage(7.8, 5.45)}>Workshop</span>
        {trip && doing === 'wait' && <span className="garage-label dark" style={percentInGarage(...spot, 84)}>Waiting: {waited} min</span>}
        {trip && doing === 'talk' && <span className="garage-label dark" style={percentInGarage(...spot, 84)}>{tripInfo[trip.id]!.asks}</span>}
      </div>
    </div>
  );
}
