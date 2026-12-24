import type { ReactNode } from 'react';
import { bubbles, newThing } from '../../levels/yesterday';
import { stopNames } from '../../levels/weeks';
import { place } from '../../map/district';
import { GARAGE, percentInGarage } from '../../map/morning';
import { catalogs, stopSpots } from '../../map/weeks';
import { personAt, spots, thingAt } from '../../map/yesterday';
import type { Shop } from '../../sim/weeks';
import type { Cause, Outcome } from '../../sim/yesterday';
import { Box, Face, palette, Shadow } from '../frank/shapes';
import { at, Back, customer, dana, desk, gus, lift, Phone, room, toolbox, wallAndChairs } from '../morning/Garage';
import { bikeRoom, bikes, counter, nora } from '../weeks/Shop';

const INK = '#12163A';
const CARTON = ['#F0C79A', '#D99A6C', '#B87A4C'] as const;

/** Walks to the next place by itself, see `.walks` in the styles. */
function Walker({ to: [x, y], children }: { to: readonly [number, number]; children: ReactNode }) {
  const spot = place(x, y);
  return <g className="walks" style={{ transform: `translate(${spot.x}px, ${spot.y}px)` }}>{children}</g>;
}

/** A sheet of paper on the back wall. */
const Sheet = ({ x: [from, to] }: { x: readonly [number, number] }) => (
  <>
    <Back x={[from, to]} z={[40, 98]} fill="#fff" />
    <Back x={[from, to]} z={[88, 98]} fill="#7A4BD6" />
    {[0.8, 0.55, 0.7, 0.4].map((width, i) => <Back key={i} x={[from + 0.12, from + 0.12 + (to - from - 0.24) * width]} z={[76 - i * 9, 80 - i * 9]} fill="#4A5380" />)}
  </>
);

/** A small screen that shows what the player built. */
const System = ({ x, y, z }: { x: number; y: number; z: number }) => (
  <>
    <Box area={[x, y, x + 0.5, y + 0.12]} height={24} colors={palette.navy} base={z} />
    <Face at={[[x + 0.05, y + 0.12, z + 4], [x + 0.45, y + 0.12, z + 4], [x + 0.45, y + 0.12, z + 21], [x + 0.05, y + 0.12, z + 21]]} fill="#FFD02E" />
  </>
);

const angry = (
  <>
    {customer}
    <circle cy="-92" r="15" fill="#FF5D47" />
    <path d="M0 -100v9M0 -85v1" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
  </>
);

/** Parts that came back, next to the door. */
const parcels = [[0.3, 3.3, 0], [0.8, 3.3, 0], [0.3, 3.8, 0], [0.8, 3.8, 0], [0.3, 3.3, 19], [0.8, 3.3, 19], [0.3, 3.8, 19], [0.55, 3.55, 38]].map(([x, y, z]) => (
  <g key={`${x} ${y} ${z}`}>
    <Box area={[x!, y!, x! + 0.44, y! + 0.44]} height={18} colors={CARTON} base={z} />
    <Face at={[[x! + 0.12, y! + 0.44, z! + 5], [x! + 0.32, y! + 0.44, z! + 5], [x! + 0.32, y! + 0.44, z! + 13], [x! + 0.12, y! + 0.44, z! + 13]]} fill="#FF5D47" />
  </g>
));

const orderScreen = (
  <>
    <Shadow area={[8.35, 0.8, 9.6, 1.15]} />
    <Box area={[8.85, 0.9, 9.05, 1.1]} height={22} colors={palette.navy} />
    <Box area={[8.35, 0.92, 9.55, 1.02]} height={50} colors={palette.navy} base={22} />
    <Face at={[[8.43, 1.02, 27], [9.47, 1.02, 27], [9.47, 1.02, 67], [8.43, 1.02, 67]]} fill="#A97BFF" />
    <Face at={[[8.55, 1.02, 53], [9.2, 1.02, 53], [9.2, 1.02, 60], [8.55, 1.02, 60]]} fill="#fff" />
    <Face at={[[8.55, 1.02, 34], [8.95, 1.02, 34], [8.95, 1.02, 43], [8.55, 1.02, 43]]} fill="#FFD02E" />
  </>
);

/** Two catalogs behind one frame. */
const oneCatalog = (
  <>
    <Back x={[2.95, 6.45]} z={[98, 106]} fill="#FF5D47" />
    <Back x={[2.95, 6.45]} z={[31, 36]} fill="#FF5D47" />
    <Back x={[4.41, 4.99]} z={[62, 68]} fill="#FF5D47" />
    <Back x={[4.67, 4.73]} z={[50, 80]} fill="#FF5D47" />
  </>
);

const paperTable = (
  <>
    <Shadow area={[4.9, 0.5, 6.3, 1.15]} />
    <Box area={[4.9, 0.5, 6.3, 1.15]} height={28} colors={CARTON} />
    {([palette.yellow, palette.sky, palette.violet] as const).map((colors, i) => <Box key={i} area={[5 + i * 0.44, 0.62, 5.33 + i * 0.44, 1.02]} height={12} colors={colors} base={28} />)}
  </>
);

const secondHall = (
  <>
    <Back x={[6.55, 8.05]} z={[0, 92]} fill={INK} />
    <Back x={[6.67, 7.93]} z={[0, 86]} fill="#FFF3CF" />
    <Back x={[6.67, 7.93]} z={[74, 86]} fill="#FFD02E" />
    <Back x={[6.9, 7.02]} z={[0, 60]} fill="#2A3266" />
    <Back x={[7.6, 7.72]} z={[0, 60]} fill="#2A3266" />
    <Back x={[6.85, 7.77]} z={[34, 52]} fill="#A97BFF" />
    <Shadow area={[6.4, 0.95, 8.1, 1.81]} />
  </>
);

const newDesk = (
  <>
    <Shadow area={[2.4, 4.25, 3.9, 4.85]} />
    <Box area={[2.4, 4.25, 3.9, 4.85]} height={34} colors={['#fff', '#FFD02E', '#E0A800']} />
    <Phone x={3.5} y={4.6} z={34} />
  </>
);

/** The shop of the client in week 5. One thing is new since last week, and everybody can see it. */
export function Place({ shop, cause, outcome }: {
  shop: Shop;
  cause: Cause;
  /** What happened with the request that somebody works on now, or null. */
  outcome: Outcome | null;
}) {
  const to = personAt(shop, cause, outcome);
  const isMoved = cause === 'screen';
  const buyer = <g transform={at(...(isMoved ? spots[shop].customerMoved : spots[shop].customer))}>{customer}</g>;
  return (
    <div className="garage">
      <div className="garage-stage">
        <svg
          viewBox={`${GARAGE.x} ${GARAGE.y} ${GARAGE.width} ${GARAGE.height}`}
          role="img"
          aria-label={shop === 'nora' ? 'Inside the bike shop: Nora, a counter with your search page, bikes, and one thing that was not there last week.' : 'Inside the garage: Dana, Gus, a desk with your screen, cars, and one thing that was not there last week.'}
        >
          {shop === 'nora' ? (
            <>
              {bikeRoom}
              {isMoved && orderScreen}
              {cause === 'merge' && oneCatalog}
              {cause === 'checks' && <><Sheet x={[1, 2.25]} />{paperTable}</>}
              <Walker to={to}>{nora}</Walker>
              {counter}
              <System x={2.05} y={2.62} z={32} />
              {cause === 'merge' && parcels}
              {outcome && buyer}
              {bikes}
            </>
          ) : (
            <>
              {room}
              {cause === 'merge' && secondHall}
              {cause === 'checks' && <Sheet x={[3.1, 4.2]} />}
              {to === spots.frank.system && <Walker to={to}>{dana}</Walker>}
              {desk}
              {!isMoved && <Phone x={2.5} y={2.5} z={34} />}
              <System x={1.85} y={2.42} z={34} />
              {wallAndChairs}
              {to === spots.frank.moved && <Walker to={to}>{dana}</Walker>}
              {isMoved && newDesk}
              {cause === 'merge' && [[0.95, 4.55], [2.9, 5.1]].map(([x, y]) => <g key={x} transform={at(x!, y!)}>{angry}</g>)}
              {outcome && buyer}
              {lift}
              <g transform={at(7.35, 4.45)}>{gus}</g>
              {toolbox}
              {to === spots.frank.checks && <Walker to={to}>{dana}</Walker>}
            </>
          )}
        </svg>
        {shop === 'nora' && cause !== 'merge' && catalogs.map((one) => <span key={one} className="garage-label" style={percentInGarage(stopSpots[one][0], 0, 101)}>{stopNames[one]}</span>)}
        <span className="garage-label new" style={percentInGarage(...thingAt[shop][cause])}>{newThing[shop][cause]}</span>
        {outcome && <span className="garage-label dark" style={percentInGarage(...to, 84)}>{bubbles[shop][outcome]}</span>}
      </div>
    </div>
  );
}
