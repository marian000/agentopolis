import type { Stop } from '../../levels/part';
import { noraLook } from '../../levels/weeks';
import { place } from '../../map/district';
import { beltAt, LINE, percentOnLine } from '../../map/part';
import type { Version } from '../../sim/part';
import { Box, Face, Flat, palette, Shadow } from '../frank/shapes';
import { at, Figure } from '../morning/Garage';

const INK = '#12163A';
const DEEP = 2.75;

const ground = (
  <>
    <Face at={[[0, DEEP], [10, DEEP], [10, DEEP, -20], [0, DEEP, -20]]} fill="#9FB2E4" />
    <Face at={[[10, 0], [10, DEEP], [10, DEEP, -20], [10, 0, -20]]} fill="#8BA0D8" />
    <Flat area={[0, 0, 10, DEEP]} fill="#DDF3E6" />
    <Flat area={[0.3, 1.25, 8.6, 1.9]} fill="#BFE0CC" />
  </>
);
const books = [palette.blue, palette.green, palette.yellow, palette.red] as const;
const catalogs = (count: number) => (
  <>
    <Shadow area={[0.35, 0.25, 1.55, 0.95]} />
    <Box area={[0.35, 0.25, 1.55, 0.95]} height={52} colors={['#F0C79A', '#D99A6C', '#B87A4C']} />
    {books.slice(0, count).map((colors, i) => <Box key={i} area={[0.45 + i * 0.27, 0.35, 0.66 + i * 0.27, 0.85]} height={22} colors={colors} base={52} />)}
  </>
);
const lens = place(2.6, 0.7, 74);
const search = (
  <>
    <Shadow area={[2.1, 0.3, 3.1, 1.1]} />
    <Box area={[2.1, 0.3, 3.1, 1.1]} height={44} colors={palette.sky} />
    <path d={`M${lens.x + 15} ${lens.y + 15}l16 16`} stroke={INK} strokeWidth="9" strokeLinecap="round" />
    <circle cx={lens.x} cy={lens.y} r="21" fill="#E9F7FF" stroke={INK} strokeWidth="7" />
  </>
);
/** Room for a part that is not built in. */
const empty = (from: number, to: number) => {
  const corners = [[from, 0.3], [to, 0.3], [to, 1.1], [from, 1.1]].map(([x, y]) => place(x!, y!));
  return <polygon points={corners.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} fill="#fff" fillOpacity=".55" stroke="#5C6BB5" strokeWidth="2.5" strokeDasharray="8 6" />;
};
const reranker = (
  <>
    <Shadow area={[3.75, 0.3, 4.65, 1.1]} />
    <Box area={[3.75, 0.3, 4.65, 1.1]} height={40} colors={palette.violet} />
    {[36, 24, 13].map((height, i) => <Box key={height} area={[3.84 + i * 0.26, 0.5, 4.04 + i * 0.26, 0.9]} height={height} colors={palette.white} base={40} />)}
  </>
);
const smallModel = (
  <>
    <Shadow area={[5.55, 0.4, 6.35, 1.1]} />
    <Box area={[5.55, 0.4, 6.35, 1.1]} height={52} colors={palette.yellow} windows={INK} />
    <Box area={[5.8, 0.6, 6.1, 0.9]} height={10} colors={palette.navy} base={52} />
  </>
);
const largeModel = (
  <>
    <Shadow area={[5.4, 0.2, 6.5, 1.1]} />
    <Box area={[5.4, 0.2, 6.5, 1.1]} height={112} colors={palette.yellow} windows={INK} rows={3} />
    <Box area={[5.65, 0.4, 6.25, 0.9]} height={14} colors={palette.navy} base={112} />
  </>
);
const check = (
  <>
    <Shadow area={[7.05, 0.3, 7.95, 1.1]} />
    <Box area={[7.05, 0.75, 7.2, 1.1]} height={66} colors={palette.green} />
    <Box area={[7.8, 0.75, 7.95, 1.1]} height={66} colors={palette.green} />
    <Box area={[7.05, 0.75, 7.95, 1.1]} height={14} colors={palette.green} base={66} />
    <Box area={[7.42, 0.85, 7.58, 1.05]} height={12} colors={palette.yellow} base={80} />
  </>
);
const belt = (
  <>
    <Box area={[0.6, 1.4, 8.7, 1.72]} height={10} colors={['#4A5595', '#2A3266', '#1B214B']} />
    {Array.from({ length: 16 }, (_, i) => <Flat key={i} area={[0.9 + i * 0.5, 1.42, 0.96 + i * 0.5, 1.7]} z={10} fill="#7C88C9" />)}
  </>
);
/** The way of the electrical parts, when only the others get the new version. */
const oldWay = <Box area={[3.3, 2.1, 8.7, 2.3]} height={6} colors={['#AEB9E6', '#8A97CF', '#6F7DBB']} />;
const page = (x: number, z: number) => <Box key={x} area={[x, 1.43, x + 0.2, 1.69]} height={2} colors={palette.white} base={z} />;
const nora = (
  <>
    <g transform={at(9.25, 0.95)}>
      <Figure shirt={noraLook.shirt} skin={noraLook.skin}>
        <path d="M-13 -54q-3 -20 13 -20t13 20q-3 -10 -13 -10t-13 10z" fill={noraLook.hair} />
        <circle cy="-77" r="7" fill={noraLook.hair} />
        <path d="M-7 -44h14v26h-14z" fill="#FFD02E" />
      </Figure>
    </g>
    <Shadow area={[8.75, 1.25, 9.75, 1.85]} />
    <Box area={[8.75, 1.25, 9.75, 1.85]} height={32} colors={['#fff', '#7FDDB0', '#2FB57E']} />
  </>
);

/** Nora's system, drawn from one version. `at`: where the request with this number is. */
export function Line({ version: { search: how, pages, rerank, large, check: hasCheck, split }, isSecond = false, request }: {
  version: Version;
  isSecond?: boolean;
  request?: { readonly id: string; readonly at: Stop };
}) {
  const reads = how === 'both';
  const names: readonly (readonly [string, number, number])[] = [
    ['Catalogs', 0.95, 96], ['Search', 2.6, 114], ['Reranker', 4.1, rerank ? 90 : 34], ['Model', 5.95, !reads ? 34 : large ? 140 : 82], ['Check', 7.65, hasCheck ? 106 : 34], ['Nora', 9.25, 96],
  ];
  const spot = request && beltAt(request.at);
  return (
    <div className="part-line">
      <div className="part-stage">
        <svg viewBox={`${LINE.x} ${LINE.y} ${LINE.width} ${LINE.height}`} role="img" aria-label="Nora’s system as a line: catalogs, search, reranker, model, check and Nora. A dashed place is empty.">
          {ground}
          {catalogs(isSecond ? 4 : 2)}
          {search}
          {rerank ? reranker : empty(3.75, 4.65)}
          {!reads ? empty(5.4, 6.5) : large ? largeModel : smallModel}
          {hasCheck ? check : empty(7.05, 7.95)}
          {belt}
          {split && oldWay}
          {reads && (pages > 1 ? [page(4.85, 10), page(4.98, 14), page(5.11, 18), page(5.24, 22)] : page(5, 10))}
          {nora}
          {request && (
            <g className="part-token" style={{ transform: `translate(${spot!.x.toFixed(1)}px, ${spot!.y.toFixed(1)}px)` }}>
              <circle r="15" fill="#FF5D47" stroke="#fff" strokeWidth="4" />
              <text y="6" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{request.id}</text>
            </g>
          )}
        </svg>
        {names.map(([name, x, z]) => <span key={name} className="garage-label" style={percentOnLine(x, 0.6, z)}>{name}</span>)}
      </div>
    </div>
  );
}
