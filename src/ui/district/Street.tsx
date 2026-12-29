import { memo } from 'react';
import { at, ISLAND, lots, pinOf, trucksAt, VIEW, type Lot, type PlaceId } from '../../map/district-street';
import { shopTexts, sourceTexts } from '../../levels/district';
import { SHOPS, type ShopId, type SourceId } from '../../sim/district-city';
import { sourceOf, type City } from '../../sim/district';

/** What the panel on the right shows. */
export type Pick = { readonly what: 'shop'; readonly shop: ShopId } | { readonly what: 'source'; readonly source: SourceId };

type Point = readonly [number, number];
type Paint = readonly [top: string, left: string, right: string];
const paints = {
  white: ['#fff', '#f1f3ff', '#c9cfee'], blue: ['#7c96ff', '#4b6bff', '#2a44c9'], orange: ['#ffd9a8', '#ff9f5a', '#c96f2e'], violet: ['#d9c2ff', '#a97bff', '#7a4bd6'],
  red: ['#ff9a8a', '#ff5d47', '#c93a2b'], green: ['#7fddb0', '#2fb57e', '#17805a'], sky: ['#bfe4ff', '#7cc6f5', '#3e93c9'], yellow: ['#ffe48a', '#ffd02e', '#e0a800'], pale: ['#eef1fb', '#dde2f3', '#bcc4e2'],
} as const satisfies Record<string, Paint>;
const coats: Readonly<Record<PlaceId, keyof typeof paints>> = {
  home: 'white', nora: 'blue', nora2: 'blue', rosa: 'orange', hotel: 'violet', frank: 'yellow', dentist: 'sky', clinic: 'green', harbor: 'sky', miller: 'red',
};
const LIT = '#ffd02e';
const DARK = '#a9b3d6';

const Shape = ({ points, fill, opacity }: { points: readonly Point[]; fill: string; opacity?: number }) => <polygon points={points.join(' ')} fill={fill} opacity={opacity} />;
const Ground = ({ x0, y0, x1, y1, fill, opacity }: { x0: number; y0: number; x1: number; y1: number; fill: string; opacity?: number }) => (
  <Shape points={[at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)]} fill={fill} opacity={opacity} />
);

function Block({ x, y, w, d, h, z = 0, paint, glass, rows = 1 }: Omit<Lot, 'pin'> & { z?: number; paint: Paint; glass?: string; rows?: number }) {
  const [top, left, right] = paint;
  const [x1, y1, t] = [x + w, y + d, z + h];
  const windows: Point[][] = [];
  if (glass) {
    for (let row = 0; row < rows; row++) {
      const [low, high] = [z + (h * (row + 0.28)) / rows, z + (h * (row + 0.74)) / rows];
      for (const [from, size, wall] of [[x, w, (a: number, q: number) => at(a, y1, q)], [y, d, (a: number, q: number) => at(x1, a, q)]] as const) {
        const count = Math.max(1, Math.round(size / 0.36));
        for (let i = 0; i < count; i++) {
          const [a, b] = [from + (size * (i + 0.22)) / count, from + (size * (i + 0.78)) / count];
          windows.push([wall(a, low), wall(b, low), wall(b, high), wall(a, high)]);
        }
      }
    }
  }
  return (
    <>
      <Shape points={[at(x, y1, z), at(x1, y1, z), at(x1, y1, t), at(x, y1, t)]} fill={left} />
      <Shape points={[at(x1, y, z), at(x1, y1, z), at(x1, y1, t), at(x1, y, t)]} fill={right} />
      <Shape points={[at(x, y, t), at(x1, y, t), at(x1, y1, t), at(x, y1, t)]} fill={top} />
      {windows.map((points, i) => <Shape key={i} points={points} fill={glass!} />)}
    </>
  );
}

function Tree({ x, y }: { x: number; y: number }) {
  const [a, b] = at(x, y);
  return (
    <>
      <ellipse cx={a + 8} cy={b + 2} rx={15} ry={6} fill="#12163a" opacity={0.12} />
      <rect x={a - 2} y={b - 15} width={4} height={15} fill="#7a4b2e" />
      <circle cx={a} cy={b - 23} r={14} fill="#4fb286" />
      <circle cx={a - 4} cy={b - 27} r={8} fill="#7fd0a8" />
    </>
  );
}

const { w: W, d: D } = ISLAND;
const Land = memo(() => (
  <>
    <Shape points={[at(0, D, -34), at(W, D, -34), at(W, D, -50), at(0, D, -50)]} fill="#9fb2e4" opacity={0.55} />
    <Shape points={[at(0, D), at(W, D), at(W, D, -24), at(0, D, -24)]} fill="#e9c98f" />
    <Shape points={[at(W, 0), at(W, D), at(W, D, -24), at(W, 0, -24)]} fill="#cfa565" />
    <Ground x0={0} y0={0} x1={W} y1={D} fill="#c4e8c9" />
    <Ground x0={0} y0={2.35} x1={W} y1={3.35} fill="#fff8e3" />
    {Array.from({ length: 17 }, (_, i) => <Ground key={i} x0={0.1 + i * 0.7} y0={2.82} x1={0.4 + i * 0.7} y1={2.88} fill="#d8c99a" />)}
    {Object.entries(lots).map(([id, { x, y, w, d }]) => (
      <Ground key={id} x0={x + w / 2 - 0.15} x1={x + w / 2 + 0.15} y0={y < 2 ? y + d : 3.35} y1={y < 2 ? 2.35 : y} fill="#fff8e3" />
    ))}
  </>
));

const Building = memo(({ id, live, lit }: { id: PlaceId; live: boolean; lit: boolean }) => {
  const { x, y, w, d, h } = lots[id];
  return (
    <>
      <Ground x0={x + 0.05} y0={y - 0.05} x1={x + w + 0.35} y1={y + d + 0.08} fill="#12163a" opacity={0.12} />
      <Block x={x} y={y} w={w} d={d} h={h} paint={paints[live ? coats[id] : 'pale']} glass={lit ? LIT : DARK} rows={id === 'hotel' ? 3 : id === 'home' ? 2 : 1} />
    </>
  );
});

/** A short status, only from what the player already knows. */
function statusOf(city: City, shop: ShopId): { readonly text: string; readonly tone: 'plain' | 'calm' | 'ask' | 'bad' } | null {
  const { status, stopped, trust } = city.clients[shop];
  if (status === 'away') return null;
  if (status === 'asks') return { text: 'Asks for help', tone: 'ask' };
  if (status === 'building') return { text: 'You build here', tone: 'plain' };
  if (status === 'gone') return { text: 'Works without you', tone: 'calm' };
  if (stopped) return { text: 'Stopped', tone: 'bad' };
  if (trust < 30) return { text: 'Is about to leave', tone: 'bad' };
  const waiting = city.waiting.filter((one) => one.shop === shop).length;
  return waiting ? { text: `${waiting} to check`, tone: 'plain' } : { text: 'Runs', tone: 'plain' };
}

/** The street. Only its names can be pressed, so that it also works with a keyboard. */
export function Street({ city, picked, onPick, moving }: { city: City; picked: Pick | null; onPick: (pick: Pick) => void; /** How long a step lasts, in milliseconds. Zero while the clock stands. */ moving: number }) {
  const back = Object.keys(lots) as PlaceId[];
  const isLive = (id: PlaceId) => !(id in city.clients) || !['away', 'gone'].includes(city.clients[id as ShopId].status);
  const isLit = (id: PlaceId) => id === 'home' || (id in city.clients && city.clients[id as ShopId].status === 'runs' && !city.clients[id as ShopId].stopped);
  // Choosing a supplier shows which shops use its papers.
  const uses = (id: PlaceId) => picked?.what === 'source' && id in city.clients && isLive(id) && sourceOf(city, id as ShopId) === picked.source;
  const sorted = back.sort((a, b) => lots[a].y - lots[b].y || lots[a].x - lots[b].x);
  const draw = (id: PlaceId) => <Building key={id} id={id} live={isLive(id)} lit={isLit(id)} />;
  return (
    <section className="dst-street" aria-label="The street">
      <div className="dst-picture">
        <svg viewBox={VIEW.join(' ')} role="img" aria-label="Your flat, seven shops and two suppliers on one street">
          <Land />
          {sorted.filter(uses).map((id) => {
            const { x, y, w, d } = lots[id];
            return <Ground key={id} x0={x - 0.2} y0={y - 0.2} x1={x + w + 0.2} y1={y + d + 0.2} fill="#ffd02e" />;
          })}
          <Tree x={2} y={0.8} />
          {sorted.filter((id) => lots[id].y < 2).map(draw)}
          <Tree x={5.7} y={0.8} />
          <Tree x={8.75} y={0.8} />
          {trucksAt(city).map(({ shop, source, x }) => {
            const [a, b] = at(x, 2.5);
            return (
              <g key={shop} className="dst-truck" style={{ transform: `translate(${a}px, ${b}px)`, transitionDuration: `${moving}ms` }}>
                <g transform={`translate(${-at(0, 0)[0]} ${-at(0, 0)[1]})`}>
                  <Block x={0} y={0} w={0.5} d={0.3} h={22} z={3} paint={paints[source === 'miller' ? 'red' : 'sky']} />
                  <Block x={-0.2} y={0.03} w={0.18} d={0.24} h={14} z={3} paint={paints.white} />
                </g>
              </g>
            );
          })}
          {sorted.filter((id) => lots[id].y > 2).map(draw)}
          <Tree x={2.7} y={5.2} />
          <Tree x={7.4} y={5.3} />
        </svg>
        <ul className="dst-pins">
          {SHOPS.map((shop) => {
            const status = statusOf(city, shop);
            // The second shop of Nora is an empty window until she rents it.
            if (shop === 'nora2' && !status) return null;
            const { left, top } = pinOf(shop);
            return (
              <li key={shop} style={{ left: `${left}%`, top: `${top}%` }}>
                <button type="button" className={`dst-pin ${status?.tone ?? 'away'}${uses(shop) ? ' uses' : ''}`} aria-pressed={picked?.what === 'shop' && picked.shop === shop} disabled={!status} onClick={() => onPick({ what: 'shop', shop })}>
                  <b>{shopTexts[shop].name}</b>
                  {status && <span>{status.text}</span>}
                </button>
              </li>
            );
          })}
          {(['harbor', 'miller'] as const).map((source) => {
            const { left, top } = pinOf(source);
            return (
              <li key={source} style={{ left: `${left}%`, top: `${top}%` }}>
                <button type="button" className="dst-pin source" aria-pressed={picked?.what === 'source' && picked.source === source} onClick={() => onPick({ what: 'source', source })}>
                  <b>{sourceTexts[source].name}</b>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
