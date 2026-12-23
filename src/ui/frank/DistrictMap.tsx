import { memo, useMemo } from 'react';
import type { Place } from '../../levels/frank-week';
import type { ToolId } from '../../sim/bill';
import { Box, Face, Flat, House, Island, palette, Pond, Shadow, Tree } from './shapes';
import { Stage, type StageProps } from './Stage';

interface DistrictMapProps extends Omit<StageProps, 'behind' | 'front'> {
  city: 'desk' | 'list' | 'models';
  tools?: readonly ToolId[];
  lit?: Place | null;
}

const noTools: readonly ToolId[] = [];

export function DistrictMap({ city, tools = noTools, lit = null, ...stage }: DistrictMapProps) {
  return <Stage {...stage} behind={<Behind city={city} tools={tools} lit={lit} />} front={<InFront city={city} />} />;
}

const Lit = ({ area }: { area: readonly [number, number, number, number] }) => (
  <g className="lit">
    <Flat area={area} fill="#FFD02E" />
  </g>
);

/** Everything north of the main road, and the road itself. */
const Behind = memo(function Behind({ city, tools, lit }: { city: DistrictMapProps['city']; tools: readonly ToolId[]; lit: Place | null }) {
  const has = (tool: ToolId) => tools.includes(tool);
  const roads = useMemo(() => ({ desk: [5.95, 8.55], list: [3.8, 8.55], models: [3.05, 4.95, 6.65, 8.75] })[city], [city]);
  return (
    <>
      <Island sideRoads={roads} />
      {lit === 'assistant' && <Lit area={[2.7, 0.75, 4.9, 2.5]} />}
      {lit === 'list' && <Lit area={[7.35, 0.75, 9.7, 2.6]} />}
      {lit === 'garage' && <Lit area={[5.35, 4.1, 8.6, 5.95]} />}
      {lit === 'office' && <Lit area={[2.3, 4.15, 4.15, 5.6]} />}
      <Tree x={0.5} y={0.5} />
      <Tree x={city === 'models' ? 1.9 : 2.1} y={0.45} />
      <Shadow area={[1, 1.5, 1.8, 2.3]} />
      <Box area={[1, 1.5, 1.8, 2.3]} height={12} colors={palette.navy} />
      <Box area={[1.14, 1.64, 1.66, 2.16]} height={38} colors={palette.yellow} base={12} />
      <Face at={[[1.24, 2.16, 22], [1.56, 2.16, 22], [1.56, 2.16, 42], [1.24, 2.16, 42]]} fill="#FFFFFF" />

      {city !== 'models' && (
        <>
          <Shadow area={[3, 1, 4.6, 2.2]} />
          <Box area={[3, 1, 4.6, 2.2]} height={44} colors={palette.violet} windows="#F4ECFF" />
          <Box area={[3.3, 1.2, 4, 1.8]} height={16} colors={palette.white} base={44} />
          <Tree x={city === 'desk' ? 6.9 : 6.2} y={0.45} />
          <Shadow area={[7.6, 1, 9.4, 2.3]} />
          <Box area={[7.6, 1, 9.4, 2.3]} height={34} colors={palette.green} windows="#E5FFF2" />
        </>
      )}
      {city === 'desk' && (
        <>
          <Shadow area={[5.5, 1.4, 6.5, 2.2]} />
          <Box area={[5.5, 1.4, 6.5, 2.2]} height={34} colors={palette.sky} />
          <Face at={[[5.62, 2.2, 10], [6.38, 2.2, 10], [6.38, 2.2, 28], [5.62, 2.2, 28]]} fill="#12163A" />
          <Box area={[5.4, 1.3, 6.6, 2.45]} height={5} colors={palette.yellow} base={36} />
        </>
      )}
      {city === 'models' && (
        <>
          {has('cache') ? <CacheStore fresh={has('fresh')} /> : <Lot area={[2.45, 1.1, 3.65, 2.15]} />}
          {has('router') ? <RouterTower /> : <Lot area={[4.4, 1.1, 5.5, 2.15]} />}
          <Shadow area={[6.1, 1.1, 7.2, 2.15]} />
          <Box area={[6.1, 1.1, 7.2, 2.15]} height={34} colors={palette.yellow} windows="#FFF8DC" />
          <Box area={[6.25, 1.25, 6.55, 1.55]} height={20} colors={palette.white} base={34} />
          <Shadow area={[7.9, 0.7, 9.6, 2.15]} />
          <Box area={[7.9, 0.7, 9.6, 2.15]} height={58} colors={palette.red} windows={has('night') ? '#6A2A33' : '#FFE3DD'} rows={2} />
          <Box area={[8.1, 0.9, 8.9, 1.6]} height={24} colors={palette.red} base={58} />
          <Box area={[9.1, 1, 9.35, 1.25]} height={36} colors={palette.white} base={58} />
          {has('cap') && <Barrier />}
        </>
      )}
    </>
  );
});

/** Everything south of the main road. */
const InFront = memo(function InFront({ city }: { city: DistrictMapProps['city'] }) {
  const [x, y, w, d] = [5.6, 4.3, 2.6, 1.1];
  return (
    <>
      <House x={0.35} y={4.25} colors={palette.blue} />
      <Tree x={1.35} y={4.35} />
      <Pond x={1.1} y={5.4} />
      <Tree x={2.1} y={5.5} />
      {city === 'models' ? (
        <>
          <House x={2.7} y={4.3} colors={palette.red} />
          <House x={3.7} y={4.35} colors={palette.green} />
          <Tree x={3.4} y={5.3} />
        </>
      ) : (
        <>
          <Shadow area={[2.6, 4.4, 3.8, 5.3]} />
          <Box area={[2.6, 4.4, 3.8, 5.3]} height={24} colors={palette.white} windows="#7CC6F5" />
          <Box area={[2.55, 4.35, 3.85, 5.35]} height={5} colors={palette.red} base={24} />
        </>
      )}
      <Tree x={4.75} y={5.5} />
      <Shadow area={[x, y, x + w, y + d]} />
      <Box area={[x, y, x + w, y + d]} height={46} colors={palette.steel} />
      {[0, 1, 2].map((i) => {
        const a = x + 0.12 + i * 0.84;
        return (
          <g key={i}>
            <Face at={[[a, y + d, 0], [a + 0.68, y + d, 0], [a + 0.68, y + d, 31], [a, y + d, 31]]} fill="#12163A" />
            <Face at={[[a, y + d, 23], [a + 0.68, y + d, 23], [a + 0.68, y + d, 31], [a, y + d, 31]]} fill="#5C6BB5" />
          </g>
        );
      })}
      <Face at={[[x, y + d, 35], [x + w, y + d, 35], [x + w, y + d, 42], [x, y + d, 42]]} fill="#FF5D47" />
      <Tree x={9.3} y={4.9} />
    </>
  );
});

export const Lot = ({ area }: { area: readonly [number, number, number, number] }) => (
  <g className="lot">
    <Flat area={area} fill="#A9D4B4" />
  </g>
);

const CacheStore = ({ fresh }: { fresh: boolean }) => (
  <g className="built">
    <Shadow area={[2.45, 1.1, 3.65, 2.15]} />
    <Box area={[2.45, 1.1, 3.65, 2.15]} height={28} colors={palette.sky} />
    <Face at={[[2.65, 2.15, 0], [3.45, 2.15, 0], [3.45, 2.15, 20], [2.65, 2.15, 20]]} fill="#12163A" />
    {[0, 1, 2].map((i) => (
      <Box key={i} area={[2.55 + i * 0.36, 1.25, 2.83 + i * 0.36, 1.6]} height={12} colors={fresh ? palette.green : palette.yellow} base={28} />
    ))}
  </g>
);

const RouterTower = () => (
  <g className="built">
    <Shadow area={[4.5, 1.2, 5.4, 2.1]} />
    <Box area={[4.5, 1.2, 5.4, 2.1]} height={38} colors={palette.blue} windows="#E4EAFF" />
    <Box area={[4.4, 1.1, 5.5, 2.15]} height={8} colors={palette.white} base={38} />
    <Box area={[4.88, 1.58, 5.02, 1.72]} height={22} colors={palette.red} base={46} />
  </g>
);

/** A barrier in front of the large model. */
const Barrier = () => (
  <g className="built">
    <Box area={[8.28, 2.6, 8.4, 2.72]} height={24} colors={palette.navy} />
    <Box area={[8.4, 2.63, 9.1, 2.69]} height={5} colors={palette.red} base={17} />
  </g>
);
