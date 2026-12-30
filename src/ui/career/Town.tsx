import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { needsCare, pointedAt, townOf, type House, type Pointer } from '../../game/town';
import { moneyText, nameOf, pieceName, scopeOf, stateText, tradeOf } from '../../levels/career';
import { hourOf, placeTags } from '../../map/town/plan';
import { TownView, type TownSpots } from '../../map/town/town-view';
import { SOFTWARE } from '../../sim/career';
import { isTouchScreen, prefersReducedMotion } from '../browser';
import { Camera } from '../quarter/Camera';
import { pressKey } from '../quarter/keys';
import { Name, type Desk } from './parts';

const SLOW = { frames: 24, seconds: 4 } as const;
/** The trades that work in a hall and not in an office. */
const HALLS = { read: [1, 2, 5], answer: [1, 5] } as const;
const isHall = ({ firm }: House) => (HALLS[firm.kind] as readonly number[]).includes(firm.face % 6);
/** Most names at one time. The rest are found through the buttons or the page of systems. */
const MOST = 14;
const rank = (house: House) => (house.state === 'stopped' ? 0 : house.state === 'letter' ? 1 : house.touched ? 2 : house.state === 'starts' ? 3 : 4);
const samePointer = (a: Pointer | null, b: Pointer) => JSON.stringify(a) === JSON.stringify(b);

/** The town where the systems of the player live. It draws only what the player knows. */
export default function Town({ desk, onLetter, onFail }: { desk: Desk; onLetter: (id: number) => void; onFail: () => void }) {
  const { seen, go } = desk;
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<TownView | null>(null);
  const tags = useRef(new Map<string, HTMLElement>());
  const spots = useRef<{ spots: TownSpots; width: number; height: number } | null>(null);
  const [isStill] = useState(prefersReducedMotion);
  const [pointer, setPointer] = useState<Pointer | null>(null);
  const [isLarge, setLarge] = useState(false);
  const sight = townOf(seen);
  const pointed = pointer && pointedAt(sight, pointer);
  const picked = pointer?.by === 'firm' ? pointed![0] : undefined;
  const named = [...(pointed ?? sight.houses.filter((house) => rank(house) < 4))].sort((a, b) => rank(a) - rank(b) || b.id - a.id).slice(0, MOST);
  const pick = (id: number | null) => {
    const house = id === null ? undefined : sight.houses.find((one) => one.id === id);
    if (house?.state === 'letter') onLetter(house.id);
    else setPointer(house ? { by: 'firm', id: house.id } : null);
  };
  const calls = useRef({ pick, onFail });
  calls.current = { pick, onFail };

  function place() {
    if (!spots.current) return;
    const { spots: at, width, height } = spots.current;
    const boxes = [...named.map(({ id }) => String(id)), 'office'].flatMap((id) => {
      const [tag, spot] = [tags.current.get(id), at.get(id)];
      return tag && spot ? [{ id, x: spot[0], y: spot[1], width: tag.offsetWidth, height: tag.offsetHeight }] : [];
    });
    const placed = placeTags(boxes, width, height);
    for (const [id, tag] of tags.current) {
      const spot = placed[id];
      tag.style.visibility = spot ? 'visible' : 'hidden';
      if (!spot) continue;
      tag.style.transform = `translate(${Math.round(spot[0])}px, ${Math.round(spot[1])}px)`;
      // The stem of a name goes behind the names below it.
      tag.style.zIndex = String(Math.max(1, Math.round(spot[1])));
      const isUnder = spot[1] > at.get(id)![1];
      tag.classList.toggle('under', isUnder);
      tag.style.setProperty('--stem', `${Math.round(isUnder ? spot[1] - at.get(id)![1] : at.get(id)![1] - spot[1] - tag.offsetHeight)}px`);
      tag.style.setProperty('--foot', `${Math.round(at.get(id)![0] - spot[0])}px`);
    }
  }

  useEffect(() => {
    let slow = 0;
    try {
      const next = new TownView(host.current!, {
        isStill, isTouch: isTouchScreen(),
        onPick: (id) => calls.current.pick(id),
        onMove: (at, width, height) => { spots.current = { spots: at, width, height }; placeNow.current(); },
        onRate: (frames) => {
          if (document.hidden) return;
          slow = frames < SLOW.frames ? slow + 1 : 0;
          if (slow === SLOW.seconds) next.setLight(true);
        },
      });
      view.current = next;
      return () => { view.current = null; next.destroy(); };
    } catch (error) {
      console.error('The 3D city could not start', error);
      calls.current.onFail();
    }
  }, [isStill]);
  const placeNow = useRef(place);
  placeNow.current = place;

  const month = useRef(seen.month);
  const drawn = JSON.stringify([seen.month, sight.houses.map(({ id, state, touched }) => [id, state, touched]), pointer]);
  useEffect(() => {
    view.current?.setPlan({
      month: seen.month, standing: sight.standing, linked: pointer?.by === 'piece', shown: pointed && new Set(pointed.map(({ id }) => id)),
      places: sight.houses.map((house) => ({ id: house.id, state: house.state, touched: house.touched, isHall: isHall(house) })),
    });
  }, [drawn]);
  useEffect(() => {
    view.current?.setHour(hourOf(seen.used, seen.own), month.current !== seen.month);
    month.current = seen.month;
  }, [seen.used, seen.own, seen.month]);
  useEffect(() => setPointer(null), [seen.month]);
  useLayoutEffect(place);
  // In the middle of the page the wheel and one finger belong to the page. The large map takes them.
  useEffect(() => {
    const element = host.current!;
    if (isLarge) return;
    const pass = (event: WheelEvent) => event.stopPropagation();
    element.addEventListener('wheel', pass, { capture: true });
    return () => element.removeEventListener('wheel', pass, { capture: true });
  }, [isLarge]);
  useEffect(() => {
    if (!isLarge) return;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setLarge(false);
    window.addEventListener('keydown', close);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', close); document.body.style.overflow = ''; };
  }, [isLarge]);

  const hold = (id: string) => (element: HTMLElement | null) => { if (element) tags.current.set(id, element); else tags.current.delete(id); };
  const home = () => view.current?.home();
  const care = sight.houses.filter(needsCare).length;
  const users = (one: Pointer) => pointedAt(sight, one).length;
  const chips: { key: string; pointer: Pointer; name: string; count: number; isName?: boolean; alarm?: boolean }[] = [
    ...(care ? [{ key: 'care', pointer: { by: 'care' } as const, name: 'Needs you', count: care, alarm: true }] : []),
    ...seen.pieces.map((piece) => ({ key: String(piece.id), pointer: { by: 'piece', piece: piece.id } as const, name: pieceName(piece), count: users({ by: 'piece', piece: piece.id }) })),
    ...SOFTWARE.map((software) => ({ key: software, pointer: { by: 'software', software } as const, name: software, count: users({ by: 'software', software }), isName: true })),
  ].filter(({ count }) => count > 0);
  return (
    <section className={`ca-town ${isLarge ? 'large' : ''}`} aria-label="Your town">
      <div className="ca-canvas" ref={host} role="group" tabIndex={0} aria-label="The town in 3D. The arrow keys move it, plus and minus change how near it is." onKeyDown={(event) => event.target === event.currentTarget && pressKey(event, view.current, home)}>
        <span ref={hold('office')} className="ca-tag office">Your office</span>
        {named.map((house) => (
          <button key={house.id} ref={hold(String(house.id))} type="button" className={`ca-tag ${house.state} ${house.touched ? 'touched' : ''}`} aria-pressed={picked?.id === house.id} onClick={() => pick(house.id)}>
            <b lang="en">{nameOf(house.firm)}</b>
            <small>{house.state === 'letter' ? 'New letter' : house.state === 'stopped' ? 'Stopped' : house.touched ? 'A change is coming' : house.state === 'starts' ? 'Starts next month' : house.state === 'over' ? 'Not in use' : 'In use'}</small>
          </button>
        ))}
      </div>
      {chips.length > 0 && (
        <div className="ca-chips" role="group" aria-label="Show in the town">
          {chips.map(({ key, pointer: one, name, count, isName, alarm }) => (
            <button key={key} type="button" className={alarm ? 'alarm' : ''} aria-pressed={samePointer(pointer, one)} onClick={() => setPointer(samePointer(pointer, one) ? null : one)}><span lang={isName ? 'en' : undefined}>{name}</span> <i>{count}</i></button>
          ))}
        </div>
      )}
      {picked && (
        <div className="ca-card" role="status">
          <p><Name firm={picked.firm} /></p>
          <p>{tradeOf(picked.firm).is}</p>
          {picked.job && <p><span>{scopeOf(picked.firm.kind, picked.job.scope)[0]}</span>. <span lang="en">{picked.firm.software}</span></p>}
          {picked.job && <p>{picked.job.scope === 'flow' && picked.job.stands ? 'No program can break there.' : stateText(picked.job)}</p>}
          {picked.job && picked.job.saved !== null && picked.job.stands && <p>Saved them {moneyText(picked.job.saved)} in the first month.</p>}
          <span className="nl-row nl-small">
            <button type="button" className="nl-button" onClick={() => go('systems')}>See your systems</button>
            <button type="button" className="nl-button" onClick={() => setPointer(null)}>Close</button>
          </span>
        </div>
      )}
      <Camera view={view} onHome={home} />
      <button type="button" className="ca-large" onClick={() => setLarge(!isLarge)}>{isLarge ? 'Back to the page' : 'Larger map'}</button>
    </section>
  );
}
