import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { sourceIsHere, type Sight } from '../../game/street';
import { clockOf, deliveryText, placeName, shopTexts, sightText, sourceTexts } from '../../levels/district';
import { linkColor, LOTS, lots, placeNames, TWIN_COLOR, type Name } from '../../map/district/plan';
import { StreetView, type Line, type Spots } from '../../map/district/street-view';
import type { ShopId } from '../../sim/district-city';
import { isTouchScreen, prefersReducedMotion } from '../browser';
import { Camera } from '../quarter/Camera';
import { pressKey } from '../quarter/keys';
import type { Pick, StreetProps } from './Street';

/** Under this many pictures a second, so many seconds in a row, the picture gets simpler by itself. */
const SLOW = { frames: 24, seconds: 4 } as const;
/** `?speed` in the address shows how fast this device draws, for a look on a real phone. */
const isMeasured = new URLSearchParams(globalThis.location?.search).has('speed');
const signs = Object.fromEntries(LOTS.map((id) => [id, id === 'home' ? '' : id === 'miller' || id === 'harbor' ? sourceTexts[id].name : shopTexts[id].name]).filter(([, name]) => name));

function linesOf({ link }: Sight, twins: readonly ShopId[] | undefined): readonly Line[] {
  const chain = (shops: readonly ShopId[], color: string) => shops.slice(1).map((to, i): Line => ({ from: shops[i]!, to, color }));
  const users = link?.users.map(({ shop }) => shop) ?? [];
  const { source } = link ?? {};
  const links = !source ? [] : sourceIsHere(source) ? users.map((to): Line => ({ from: source, to, color: linkColor(source) })) : chain(users, linkColor(source));
  return [...links, ...(twins ? chain(twins, TWIN_COLOR) : [])];
}

interface Props extends StreetProps {
  readonly view: RefObject<StreetView | null>;
  /** Milliseconds that a step of the clock lasts at this speed. */
  readonly step: number;
  readonly onFail: () => void;
  readonly onSlow: () => void;
}
/** The street in 3D. The names are buttons over the picture, so it also works with a keyboard. */
export default function Street3D({ now, sight, twins, picked, onPick, view, step, onFail, onSlow }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const names = useRef<Partial<Record<string, HTMLButtonElement | null>>>({});
  const seen = useRef<{ spots: Spots; width: number; height: number } | null>(null);
  const [isStill] = useState(prefersReducedMotion);
  const [rate, setRate] = useState<number | null>(null);
  const calls = useRef({ onPick, onFail, onSlow, sight });
  calls.current = { onPick, onFail, onSlow, sight };

  function place() {
    if (!seen.current) return;
    const { spots, width, height } = seen.current;
    const all = LOTS.flatMap((id): Name[] => {
      const name = names.current[id];
      const [x, y] = spots[id];
      const isHere = x > -20 && x < width + 20 && y > -20 && y < height + 40;
      if (name) name.style.visibility = isHere ? 'visible' : 'hidden';
      return name && isHere ? [{ id, x, y, width: name.offsetWidth, height: name.offsetHeight }] : [];
    });
    for (const [id, [x, y]] of Object.entries(placeNames(all, width, height))) {
      const name = names.current[id]!;
      const spot = spots[id as keyof Spots][1];
      name.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      const isOver = lots[id as keyof Spots].row === 'back';
      name.classList.toggle('over', isOver);
      name.style.setProperty('--stem', `${Math.max(0, Math.round(isOver ? spot - y - name.offsetHeight : y - spot))}px`);
    }
  }

  const pick = (id: (typeof LOTS)[number]) => {
    if (id === 'home') return;
    const next: Pick = id === 'miller' || id === 'harbor' ? { what: 'source', source: id } : { what: 'shop', shop: id };
    if (next.what === 'source' || calls.current.sight.shops[next.shop].status !== 'away') calls.current.onPick(next);
  };

  useEffect(() => {
    let slow = 0;
    try {
      const next = new StreetView(host.current!, {
        signs, isStill, isTouch: isTouchScreen(), onPick: pick,
        onMove: (spots, width, height) => {
          seen.current = { spots, width, height };
          place();
        },
        onRate: (frames) => {
          if (isMeasured) setRate(frames);
          if (document.hidden) return;
          slow = frames < SLOW.frames ? slow + 1 : 0;
          if (slow === SLOW.seconds) next.setLight(true);
          if (slow === SLOW.seconds * 2) calls.current.onSlow();
        },
      });
      view.current = next;
      return () => {
        view.current = null;
        next.destroy();
      };
    } catch (error) {
      console.error('The 3D street could not start', error);
      calls.current.onFail();
    }
  }, [isStill]);

  const lines = linesOf(sight, twins);
  const drawn = lines.map(({ from, to, color }) => `${from} ${to} ${color}`).join();
  const isRented = !['away', 'asks'].includes(sight.shops.nora2.status);
  useEffect(() => view.current?.setLines(lines), [drawn]);
  useEffect(() => view.current?.setRented(isRented), [isRented]);
  useEffect(() => {
    view.current?.setClock(now, step);
    view.current?.setTrips(sight.trips);
    view.current?.setShops(sight.shops);
  }, [now, step, sight]);
  useLayoutEffect(place);

  const home = () => view.current?.home();
  return (
    <div className="st-map">
      <div className="st-canvas" ref={host} role="group" tabIndex={0} aria-label="The street in 3D. The arrow keys move it, plus and minus change how near it is." onKeyDown={(event) => event.target === event.currentTarget && pressKey(event, view.current, home)}>
        {LOTS.map((id) => {
          const hold = (element: HTMLButtonElement | null) => { names.current[id] = element; };
          if (id === 'home') return <button key={id} ref={hold} type="button" className="st-name calm" disabled><b>{placeName[id]}</b></button>;
          if (id === 'miller' || id === 'harbor') {
            return (
              <button key={id} ref={hold} type="button" className="st-name source" aria-pressed={picked?.what === 'source' && picked.source === id} onClick={() => pick(id)}>
                <b aria-hidden="true">{placeName[id]}</b><span className="visually-hidden">{sourceTexts[id].name}</span>
              </button>
            );
          }
          const shop = sight.shops[id];
          // The second shop of Nora is an empty window until she rents it.
          if (id === 'nora2' && shop.status === 'away') return null;
          const delivery = sight.link?.users.find((one) => one.shop === id);
          const comes = delivery && deliveryText(now, delivery);
          return (
            <button key={id} ref={hold} type="button" className={`st-name ${shop.status}${delivery ? ' linked' : ''}`} style={delivery && { borderColor: linkColor(sight.link!.source) }} aria-pressed={picked?.what === 'shop' && picked.shop === id} disabled={shop.status === 'away'} onClick={() => pick(id)}>
              <b aria-hidden="true"><Mark status={shop.status} />{placeName[id]}</b>
              <span className="visually-hidden">{shopTexts[id].name}</span>
              {shop.status !== 'away' && <span className="visually-hidden">{sightText(shop)}</span>}
              {comes ? <small>{comes}</small> : shop.waiting > 0 && <small className="st-waits" aria-hidden="true"><i />{shop.waiting} · {clockOf(shop.due!)}</small>}
              {shop.wrong > 0 && <em><span aria-hidden="true">{shop.wrong}</span><span className="visually-hidden">Wrong ones seen today: {shop.wrong}</span></em>}
            </button>
          );
        })}
      </div>
      {rate !== null && <p className="st-rate"><b>{rate}</b> pictures a second. 60 is smooth, 30 is still fine.</p>}
      <Camera view={view} onHome={home} />
    </div>
  );
}

/** One sign for one state. The words stand in the panel and for a screen reader. */
function Mark({ status }: { status: string }) {
  const shape = { runs: 'M3 1.5 10.5 6 3 10.5Z', stopped: 'M2 1.5h3v9H2zM7 1.5h3v9H7z', building: 'M1 10.5h10M3 10.5V4l3-2.5L9 4v6.5M3 6.5h6', asks: 'M3.5 4a2.5 2.5 0 1 1 3.4 2.3Q6 6.8 6 7.8M6 10v.6', leaving: 'M6 1.5v6M6 10v.6' }[status];
  if (!shape) return null;
  const isLine = ['building', 'asks', 'leaving'].includes(status);
  return <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d={shape} fill={isLine ? 'none' : 'currentColor'} stroke={isLine ? 'currentColor' : 'none'} strokeWidth="1.8" strokeLinecap="round" /></svg>;
}
