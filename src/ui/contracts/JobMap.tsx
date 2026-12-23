import { memo } from 'react';
import type { BuildingLook } from '../../levels/contracts/contract';
import type { Place } from '../../levels/place';
import { SLOTS } from '../../map/job';
import { Lot } from '../frank/DistrictMap';
import { Box, Face, House, Island, palette, Pond, Shadow, Tree } from '../frank/shapes';
import { Stage, type Name, type StageProps } from '../frank/Stage';

/** Names of neighbors overlap from left to right, so a name may be at most this much higher than the one before it. */
const STEP = 8;

const roofHeight: Readonly<Record<BuildingLook, number>> = { hall: 40, store: 44, tower: 74, small: 56, large: 100, booth: 40, lab: 64 };

export const isBuilt = ({ buildings }: Place, slot: number, picked: readonly string[]) =>
  buildings[slot]!.needs?.some((need) => picked.includes(need)) ?? true;

export function JobMap({ contract, picked, tags, ...stage }: Omit<StageProps, 'behind' | 'front' | 'names' | 'label'> & {
  contract: Place;
  picked: readonly string[];
  /** Said after the name of a building, for example what a client brings. */
  tags?: Readonly<Partial<Record<number, string>>>;
}) {
  const built = contract.buildings.map((_, slot) => isBuilt(contract, slot, picked));
  const heights = contract.buildings.map(({ look }) => roofHeight[look]);
  for (let slot = 2; slot >= 0; slot--) if (built[slot + 1]) heights[slot] = Math.max(heights[slot]!, heights[slot + 1]! - STEP);
  const names: readonly Name[] = [
    ...contract.buildings.flatMap(({ name }, slot) =>
      built[slot] ? [{ id: String(slot), text: tags?.[slot] ? `${name}: ${tags[slot]}` : name, at: [SLOTS[slot]!, 1.6, heights[slot]!] } as const] : [],
    ),
    { id: 'shop', text: contract.shop.name, at: [6.9, 4.85, 50] },
    ...(contract.office ? [{ id: 'office', text: contract.office.name, at: [3.2, 4.85, 32] } as const] : []),
  ];
  return (
    <Stage
      {...stage}
      names={names}
      label={`${contract.client}: ${names.map(({ text }) => text).join(', ')}`}
      behind={<Behind contract={contract} built={built.join()} />}
      front={<InFront contract={contract} />}
    />
  );
}

const Behind = memo(function Behind({ contract, built }: { contract: Place; built: string }) {
  const isThere = built.split(',').map((one) => one === 'true');
  return (
    <>
      <Island sideRoads={SLOTS} />
      <Tree x={0.5} y={0.5} />
      <Tree x={2.2} y={0.45} />
      <Shadow area={[1, 1.5, 1.8, 2.3]} />
      <Box area={[1, 1.5, 1.8, 2.3]} height={12} colors={palette.navy} />
      <Box area={[1.14, 1.64, 1.66, 2.16]} height={38} colors={palette.yellow} base={12} />
      <Face at={[[1.24, 2.16, 22], [1.56, 2.16, 22], [1.56, 2.16, 42], [1.24, 2.16, 42]]} fill="#FFFFFF" />
      {contract.buildings.map(({ look, needs }, slot) => {
        const x = SLOTS[slot]!;
        if (!isThere[slot]) return <Lot key={slot} area={[x - 0.6, 1.1, x + 0.6, 2.15]} />;
        return (
          <g key={slot} className={needs ? 'built' : undefined}>
            <Building look={look} x={x} />
          </g>
        );
      })}
    </>
  );
});

function Building({ look, x }: { look: BuildingLook; x: number }) {
  const [a, b] = [x - 0.6, x + 0.6];
  switch (look) {
    case 'hall':
      return (
        <>
          <Shadow area={[a, 0.9, b, 2.15]} />
          <Box area={[a, 0.9, b, 2.15]} height={34} colors={palette.green} windows="#E5FFF2" />
        </>
      );
    case 'store':
      return (
        <>
          <Shadow area={[a, 1.1, b, 2.15]} />
          <Box area={[a, 1.1, b, 2.15]} height={30} colors={palette.sky} />
          <Face at={[[x - 0.4, 2.15, 0], [x + 0.4, 2.15, 0], [x + 0.4, 2.15, 21], [x - 0.4, 2.15, 21]]} fill="#12163A" />
          {[0, 1, 2].map((i) => (
            <Box key={i} area={[a + 0.1 + i * 0.36, 1.25, a + 0.38 + i * 0.36, 1.6]} height={12} colors={palette.yellow} base={30} />
          ))}
        </>
      );
    case 'tower':
      return (
        <>
          <Shadow area={[x - 0.45, 1.2, x + 0.45, 2.1]} />
          <Box area={[x - 0.45, 1.2, x + 0.45, 2.1]} height={42} colors={palette.blue} windows="#E4EAFF" />
          <Box area={[x - 0.55, 1.1, x + 0.55, 2.15]} height={8} colors={palette.white} base={42} />
          <Box area={[x - 0.07, 1.58, x + 0.07, 1.72]} height={20} colors={palette.red} base={50} />
        </>
      );
    case 'small':
      return (
        <>
          <Shadow area={[a, 1.1, b, 2.15]} />
          <Box area={[a, 1.1, b, 2.15]} height={34} colors={palette.yellow} windows="#FFF8DC" />
          <Box area={[a + 0.15, 1.25, a + 0.45, 1.55]} height={20} colors={palette.white} base={34} />
        </>
      );
    case 'large':
      return (
        <>
          <Shadow area={[a, 0.8, b, 2.15]} />
          <Box area={[a, 0.8, b, 2.15]} height={56} colors={palette.red} windows="#FFE3DD" rows={2} />
          <Box area={[a + 0.15, 0.95, x + 0.15, 1.6]} height={22} colors={palette.red} base={56} />
          <Box area={[b - 0.35, 1, b - 0.12, 1.23]} height={32} colors={palette.white} base={56} />
        </>
      );
    case 'booth':
      return (
        <>
          <Shadow area={[x - 0.45, 1.35, x + 0.45, 2.15]} />
          <Box area={[x - 0.45, 1.35, x + 0.45, 2.15]} height={28} colors={palette.white} windows="#7CC6F5" />
          <Box area={[x - 0.55, 1.25, x + 0.55, 2.3]} height={6} colors={palette.red} base={28} />
        </>
      );
    case 'lab':
      return (
        <>
          <Shadow area={[a, 1, b, 2.15]} />
          <Box area={[a, 1, b, 2.15]} height={42} colors={palette.violet} windows="#F4ECFF" />
          <Box area={[a + 0.2, 1.2, b - 0.4, 1.75]} height={16} colors={palette.white} base={42} />
        </>
      );
  }
}

const InFront = memo(function InFront({ contract: { office, portrait } }: { contract: Place }) {
  const [x, y, w, d] = [5.6, 4.3, 2.6, 1.1];
  return (
    <>
      <House x={0.35} y={4.25} colors={palette.blue} />
      <Tree x={1.35} y={4.35} />
      <Pond x={1.1} y={5.4} />
      <Tree x={2.1} y={5.5} />
      {office ? (
        <>
          <Shadow area={[2.6, 4.4, 3.8, 5.3]} />
          <Box area={[2.6, 4.4, 3.8, 5.3]} height={24} colors={palette.white} windows="#7CC6F5" />
          <Box area={[2.55, 4.35, 3.85, 5.35]} height={5} colors={palette.yellow} base={24} />
        </>
      ) : (
        <>
          <House x={2.7} y={4.3} colors={palette.red} />
          <House x={3.7} y={4.35} colors={palette.green} />
          <Tree x={3.4} y={5.3} />
        </>
      )}
      <Tree x={4.75} y={5.5} />
      <Shadow area={[x, y, x + w, y + d]} />
      <Box area={[x, y, x + w, y + d]} height={46} colors={palette.steel} />
      {[0, 1, 2].map((i) => {
        const [from, to] = [x + 0.14 + i * 0.84, x + 0.78 + i * 0.84];
        const isDoor = i === 1;
        return <Face key={i} at={[[from, y + d, isDoor ? 0 : 9], [to, y + d, isDoor ? 0 : 9], [to, y + d, 28], [from, y + d, 28]]} fill={isDoor ? '#12163A' : '#7CC6F5'} />;
      })}
      {/* An awning in the client's color. */}
      <Face at={[[x, y + d, 40], [x + w, y + d, 40], [x + w, y + d + 0.22, 31], [x, y + d + 0.22, 31]]} fill={portrait.back} />
      {[0, 2, 4, 6].map((i) => (
        <Face key={i} at={[[x + i * 0.37, y + d, 40], [x + (i + 1) * 0.37, y + d, 40], [x + (i + 1) * 0.37, y + d + 0.22, 31], [x + i * 0.37, y + d + 0.22, 31]]} fill="#FFFFFF" />
      ))}
      <Tree x={9.3} y={4.9} />
    </>
  );
});
