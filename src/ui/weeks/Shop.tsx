import { place } from '../../map/district';
import { GARAGE, percentInGarage } from '../../map/morning';
import { BENCH, catalogs, noraAt, stopSpots } from '../../map/weeks';
import type { Search } from '../../sim/weeks';
import { noraLook, stopNames, stopShort } from '../../levels/weeks';
import { Box, Face, Flat, palette, Shadow } from '../frank/shapes';
import { at, Back, Figure, Left } from '../morning/Garage';

const INK = '#12163A';
const HIGH = 112;
const DEEP = 5.6;

/** Drawn from the side, standing at 0, 0. */
const Bike = ({ color }: { color: string }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="0" cy="2" rx="50" ry="8" fill={INK} opacity=".12" />
    {[-28, 28].map((x) => <circle key={x} cx={x} cy="-19" r="18" stroke={INK} strokeWidth="4" />)}
    <path d="M-28 -19L-10 -47H20L-2 -19ZM-10 -47L-2 -19M28 -19L17 -56" stroke={color} strokeWidth="6" />
    <path d="M-18 -53h14M10 -58h12" stroke={INK} strokeWidth="6" />
    <circle cx="-2" cy="-19" r="5" fill={INK} />
  </g>
);

const nora = (
  <Figure shirt={noraLook.shirt} skin={noraLook.skin}>
    <circle cy="-75" r="6" fill={noraLook.hair} />
    <path d="M-12 -59q2 -13 12 -13t12 13z" fill={noraLook.hair} />
  </Figure>
);

const headers = { city: '#FFD02E', nordic: '#7CC6F5', velo: '#A97BFF' } as const;

const room = (
  <>
    <Face at={[[0, DEEP], [10, DEEP], [10, DEEP, -22], [0, DEEP, -22]]} fill="#9FB2E4" />
    <Face at={[[10, 0], [10, DEEP], [10, DEEP, -22], [10, 0, -22]]} fill="#8BA0D8" />
    <Flat area={[0, 0, 10, DEEP]} fill="#E8F6EA" />
    <Flat area={[5, 3, 9.4, 5.2]} fill="#CFE9D6" />
    <Left y={[0, DEEP]} z={[0, HIGH]} fill="#BDE5CB" />
    <Back x={[0, 10]} z={[0, HIGH]} fill="#DDF3E3" />
    <Back x={[0, 10]} z={[HIGH, HIGH + 8]} fill={INK} />
    <Left y={[0, DEEP]} z={[HIGH, HIGH + 8]} fill="#2A3266" />
    <Left y={[1, 2.6]} z={[46, 90]} fill="#BFE4FF" />
    <Left y={[1.74, 1.84]} z={[46, 90]} fill="#fff" />
    <Left y={[4.2, 5.2]} z={[0, 86]} fill="#7A4BD6" />
    <Left y={[4.35, 5.05]} z={[40, 78]} fill="#E3D3FF" />
    {/* Three catalogs on three screens */}
    {catalogs.map((stop) => {
      const x = stopSpots[stop][0] - 0.65;
      return (
        <g key={stop}>
          <Back x={[x - 0.06, x + 1.36]} z={[36, 98]} fill={INK} />
          <Back x={[x, x + 1.3]} z={[40, 94]} fill="#fff" />
          <Back x={[x, x + 1.3]} z={[82, 94]} fill={headers[stop as keyof typeof headers]} />
          {[0, 1, 2].map((row) => <Back key={row} x={[x + 0.12, x + 0.7 + 0.16 * ((row + x) % 3)]} z={[70 - row * 10, 74 - row * 10]} fill="#C9CFEE" />)}
        </g>
      );
    })}
    {/* Wheels on the wall */}
    {[9.05, 9.6].map((x) => {
      const spot = place(x, 0, 70);
      return <ellipse key={x} cx={spot.x} cy={spot.y} rx="15" ry="21" fill="none" stroke={INK} strokeWidth="4" />;
    })}
  </>
);

const phoneAt = place(1.75, 2.75, 32);
const counter = (
  <>
    <Shadow area={[0.95, 2.35, 2.7, 3.1]} />
    <Box area={[0.95, 2.35, 2.7, 3.1]} height={32} colors={['#fff', '#59CF9C', '#17805A']} />
    <rect x={phoneAt.x - 13} y={phoneAt.y - 10} width="26" height="11" rx="4" fill="#FF5D47" />
    <rect x={phoneAt.x - 15} y={phoneAt.y - 16} width="30" height="7" rx="3.5" fill="#C93A2B" />
  </>
);

const bikes = (
  <>
    <Box area={[7.45, 3.75, 7.6, 3.9]} height={40} colors={palette.navy} />
    <g transform={at(7.55, 4.25)}>
      <g transform="translate(0 -16)">
        <Bike color="#FF5D47" />
      </g>
    </g>
    <g transform={at(3.4, 4.9)}>
      <Bike color="#2B50F2" />
    </g>
    <Box area={[8.8, 4.5, 9.3, 5]} height={24} colors={palette.yellow} />
  </>
);

/** Nora's shop at one minute of the morning. */
export function BikeShop({ searches, time }: { searches: readonly Search[]; time: number }) {
  const { at: spot, search, stop } = noraAt(searches, time);
  const isInFront = spot[1] > 3.4;
  const walker = <g transform={at(...spot)}>{nora}</g>;
  return (
    <div className="garage">
     <div className="garage-stage">
      <svg viewBox={`${GARAGE.x} ${GARAGE.y} ${GARAGE.width} ${GARAGE.height}`} role="img" aria-label="Inside the bike shop. Nora repairs a bike. Three screens hang on the wall, one for each catalog, and a phone stands on the counter.">
        {room}
        {!isInFront && walker}
        {counter}
        {bikes}
        {isInFront && walker}
      </svg>
      {catalogs.map((one) => <span key={one} className="garage-label" style={percentInGarage(stopSpots[one][0], 0, 101)}>{stopNames[one]}</span>)}
      {search && stop ? (
        <span className="garage-label dark" style={percentInGarage(...spot, 88)}>{stopShort[search.kind][stop]}</span>
      ) : (
        spot === BENCH && <span className="garage-label" style={percentInGarage(...spot, 88)}>Repairs a bike</span>
      )}
     </div>
    </div>
  );
}
