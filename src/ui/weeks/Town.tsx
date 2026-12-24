import { memo } from 'react';
import type { Drive } from '../../map/district';
import { SHOP_X } from '../../map/weeks';
import { SHOPS, type Shop } from '../../sim/weeks';
import { shopInfo } from '../../levels/weeks';
import { Box, Face, House, Island, palette, Pond, Shadow, Tree } from '../frank/shapes';
import { Stage, type Name, type Scene } from '../frank/Stage';

const names: readonly Name[] = [
  { id: 'nora', text: shopInfo.nora.name, at: [SHOP_X.nora, 1.5, 66] },
  { id: 'frank', text: shopInfo.frank.name, at: [SHOP_X.frank, 1.4, 66] },
  { id: 'office', text: 'Your office', at: [3.2, 4.85, 40] },
];

/** A small town with two possible clients. A green roof box means that your system runs there. */
export function Town({ chosen, running, parked, scene, onShop }: {
  chosen: Shop;
  running: readonly Shop[];
  parked: readonly Drive[];
  scene: Scene | null;
  onShop: (shop: Shop) => void;
}) {
  return (
    <Stage
      label="A small town with one road. Nora’s bike shop and Frank’s garage stand north of it, your office stands south."
      behind={<North noraRuns={running.includes('nora')} frankRuns={running.includes('frank')} />}
      front={south}
      names={names}
      chosen={chosen}
      onName={(id) => {
        const shop = SHOPS.find((one) => one === id);
        if (shop) onShop(shop);
      }}
      parked={parked}
      scene={scene}
    />
  );
}

const System = ({ x, y, z }: { x: number; y: number; z: number }) => (
  <g className="built">
    <Box area={[x, y, x + 0.5, y + 0.4]} height={16} colors={palette.green} base={z} />
  </g>
);

const North = memo(function North({ noraRuns, frankRuns }: { noraRuns: boolean; frankRuns: boolean }) {
  return (
    <>
      <Island sideRoads={[SHOP_X.nora, SHOP_X.frank]} />
      <Tree x={0.6} y={0.6} />
      <House x={1.1} y={1.5} colors={palette.sky} />
      <House x={2.3} y={0.9} colors={palette.yellow} />
      <Tree x={2.2} y={2.2} />
      {/* Nora's Bikes */}
      <Shadow area={[3.7, 1, 5.5, 2.15]} />
      <Box area={[3.7, 1, 5.5, 2.15]} height={36} colors={palette.white} />
      <Face at={[[3.85, 2.15, 6], [4.75, 2.15, 6], [4.75, 2.15, 26], [3.85, 2.15, 26]]} fill="#BFE4FF" />
      <Face at={[[4.95, 2.15, 0], [5.3, 2.15, 0], [5.3, 2.15, 26], [4.95, 2.15, 26]]} fill="#7A4BD6" />
      <Box area={[3.62, 0.92, 5.58, 2.35]} height={7} colors={palette.violet} base={36} />
      {noraRuns && <System x={4.7} y={1.2} z={43} />}
      <Tree x={6.3} y={0.7} />
      <Tree x={6.2} y={1.9} />
      {/* Frank's Garage */}
      <Shadow area={[7, 0.9, 9.4, 2.1]} />
      <Box area={[7, 0.9, 9.4, 2.1]} height={42} colors={palette.steel} />
      {[0, 1, 2].map((i) => {
        const a = 7.12 + i * 0.78;
        return (
          <g key={i}>
            <Face at={[[a, 2.1, 0], [a + 0.62, 2.1, 0], [a + 0.62, 2.1, 28], [a, 2.1, 28]]} fill="#12163A" />
            <Face at={[[a, 2.1, 21], [a + 0.62, 2.1, 21], [a + 0.62, 2.1, 28], [a, 2.1, 28]]} fill="#5C6BB5" />
          </g>
        );
      })}
      <Face at={[[7, 2.1, 32], [9.4, 2.1, 32], [9.4, 2.1, 38], [7, 2.1, 38]]} fill="#FF5D47" />
      {frankRuns && <System x={8.5} y={1.2} z={42} />}
    </>
  );
});

const south = (
  <>
    <House x={0.5} y={4.4} colors={palette.red} />
    <Tree x={1.6} y={4.5} />
    <Tree x={2.1} y={5.4} />
    <Shadow area={[2.7, 4.5, 3.7, 5.3]} />
    <Box area={[2.7, 4.5, 3.7, 5.3]} height={22} colors={palette.white} windows="#7CC6F5" />
    <Box area={[2.65, 4.45, 3.75, 5.35]} height={5} colors={palette.yellow} base={22} />
    <House x={4.7} y={4.5} colors={palette.green} />
    <House x={5.8} y={4.9} colors={palette.blue} />
    <Pond x={7.4} y={5.1} />
    <Tree x={8.6} y={4.6} />
    <Tree x={9.3} y={5.4} />
  </>
);
