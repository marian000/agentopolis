import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { depot, DEPOT_PLACES, type DepotPlace } from '../../map/site/depot';
import { SiteView, type SiteSpots } from '../../map/site/site-view';
import { placeTags } from '../../map/town/plan';
import { isTouchScreen, prefersReducedMotion } from '../browser';
import type { StageProps } from './Stage';

const SLOW = { frames: 24, seconds: 4 } as const;
/** People get a smaller name than places. */
export const tagNames: Readonly<Record<DepotPlace, string>> = { dispatch: 'Dispatch', bench: 'Test bench', meeting: 'Meeting room', denise: 'Denise', alan: 'Alan', irene: 'Irene' };
const isPerson = (id: DepotPlace) => id === 'denise' || id === 'alan' || id === 'irene';

/** The depot in 3D, with its names as buttons over it. It is told where to look and at what hour, and nothing else. */
export default function Scene({ place, hour, isMeeting, cover, under, onPick, onFail }: StageProps & { onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<SiteView | null>(null);
  const tags = useRef(new Map<string, HTMLElement>());
  const spots = useRef<{ at: SiteSpots; width: number; height: number } | null>(null);
  const [isStill] = useState(prefersReducedMotion);
  const calls = useRef({ onPick, onFail });
  calls.current = { onPick, onFail };

  function put() {
    if (!spots.current) return;
    const { at, width, height } = spots.current;
    const boxes = DEPOT_PLACES.flatMap((id) => {
      const [tag, spot] = [tags.current.get(id), at.get(id)];
      return tag && spot ? [{ id, x: spot[0], y: spot[1], width: tag.offsetWidth, height: tag.offsetHeight }] : [];
    });
    const placed = placeTags(boxes, width, height);
    // A name under the bar or under Ruth would only be half a word.
    const own = host.current!.getBoundingClientRect();
    const over = [...host.current!.closest('.nlg')!.querySelectorAll(':is(header,.nlg-side>*)')].map((one) => one.getBoundingClientRect());
    for (const [id, tag] of tags.current) {
      const at = placed[id];
      const [left, top] = at ? [own.left + at[0], own.top + at[1]] : [0, 0];
      const spot = over.some((box) => left < box.right && box.left < left + tag.offsetWidth && top < box.bottom && box.top < top + tag.offsetHeight) ? undefined : at;
      tag.style.visibility = spot ? 'visible' : 'hidden';
      if (spot) tag.style.transform = `translate(${Math.round(spot[0])}px, ${Math.round(spot[1])}px)`;
    }
  }
  const putNow = useRef(put);
  putNow.current = put;

  useEffect(() => {
    let slow = 0;
    try {
      const next = new SiteView(host.current!, depot, {
        isStill, isTouch: isTouchScreen(),
        onPick: (id) => calls.current.onPick?.(id as DepotPlace),
        onMove: (at, width, height) => { spots.current = { at, width, height }; putNow.current(); },
        onRate: (frames) => {
          if (document.hidden) return;
          slow = frames < SLOW.frames ? slow + 1 : 0;
          if (slow === SLOW.seconds) next.setLight(true);
        },
      });
      view.current = next;
      return () => { view.current = null; next.destroy(); };
    } catch (error) {
      console.error('The depot could not start', error);
      calls.current.onFail();
    }
  }, [isStill]);
  useEffect(() => view.current?.setHour(hour), [hour]);
  useEffect(() => view.current?.setMeeting(isMeeting), [isMeeting]);
  useEffect(() => view.current?.visit(place, cover, under), [place, cover, under]);
  useLayoutEffect(put);

  return (
    <div className="nlg-canvas" ref={host}>
      {DEPOT_PLACES.filter((id) => !isMeeting || !isPerson(id)).map((id) => {
        const hold = (element: HTMLElement | null) => { if (element) tags.current.set(id, element); else tags.current.delete(id); };
        return onPick
          ? <button key={id} ref={hold} type="button" className={`nlg-tag ${isPerson(id) ? 'person' : ''} ${id === place ? 'here' : ''}`} onClick={() => onPick(id)}>{tagNames[id]}</button>
          : <span key={id} ref={hold} className={`nlg-tag ${isPerson(id) ? 'person' : ''} ${id === place ? 'here' : ''}`}>{tagNames[id]}</span>;
      })}
    </div>
  );
}
