import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { placeInfo } from '../../levels/quarter';
import { PLACES, type PlaceId } from '../../map/quarter/plan';
import { QuarterView, type LabelSpot, type QuarterNews, type Work } from '../../map/quarter/quarter-view';
import { isTouchScreen, prefersReducedMotion } from '../browser';

const signs = Object.fromEntries(PLACES.filter((id) => id !== 'home').map((id) => [id, placeInfo[id].name]));
/** Under this many pictures a second, for this many looks at the clock in a row (five a second), the picture gets simpler by itself. */
const SLOW = { frames: 24, looks: 20 } as const;

interface Options {
  /** On a small screen names may cover each other. These come first, the others wait until there is room. */
  readonly first: readonly PlaceId[];
  readonly work?: Work;
  readonly onPick: (id: PlaceId) => void;
  readonly onHome: () => void;
}

/** The 3D quarter on a screen: starts it, moves the names over the buildings, and makes the picture simpler on a slow device. */
export function useQuarter({ first, work, onPick, onHome }: Options) {
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<Partial<Record<PlaceId, HTMLButtonElement | null>>>({});
  const view = useRef<QuarterView | null>(null);
  const slowLooks = useRef(0);
  const pick = useRef(onPick);
  pick.current = onPick;
  const [isStill] = useState(prefersReducedMotion);
  const [isTouch] = useState(isTouchScreen);
  const [failed, setFailed] = useState(false);
  const [isLight, setLight] = useState(false);
  const [isHelped, setHelped] = useState(false);
  const [news, setNews] = useState<QuarterNews>({ hour: 9.4, waiting: 0, stop: null, frames: 0 });

  // The names move with every picture, so they do not go through React.
  function placeLabels(spots: Readonly<Record<PlaceId, LabelSpot>>) {
    // The map may draw once more while the screen is closing.
    if (!host.current) return;
    const { clientWidth, clientHeight } = host.current;
    const isSmall = clientWidth <= 700 || clientHeight < 440;
    const taken: { x: number; y: number; half: number }[] = [];
    for (const id of first) {
      const label = labels.current[id];
      if (!label) continue;
      const { x, y, isVisible } = spots[id];
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      label.style.visibility = isVisible ? 'visible' : 'hidden';
      if (!isVisible || !isSmall) {
        label.classList.remove('waits');
        continue;
      }
      // A name can have a second line under it.
      const half = Math.max(...Array.from(label.childNodes, ({ textContent }) => textContent!.length)) * 3.4 + 9;
      const tall = label.childNodes.length > 1 ? 44 : 26;
      const waits = taken.some((one) => Math.abs(one.x - x) < one.half + half && Math.abs(one.y - y) < tall);
      label.classList.toggle('waits', waits);
      if (!waits) taken.push({ x, y, half });
    }
  }

  function watch(next: QuarterNews) {
    setNews(next);
    const isSlow = next.frames > 0 && next.frames < SLOW.frames && !document.hidden;
    slowLooks.current = isSlow ? slowLooks.current + 1 : 0;
    if (slowLooks.current !== SLOW.looks) return;
    setHelped(true);
    setLight(true);
    view.current?.setLight(true);
  }

  useEffect(() => {
    try {
      const next = new QuarterView(host.current!, { signs, work, isStill, isTouch, onPick: (id) => pick.current(id), onNews: watch, onLabels: placeLabels });
      view.current = next;
      return () => {
        view.current = null;
        next.destroy();
      };
    } catch (error) {
      console.error('The 3D city could not start', error);
      setFailed(true);
    }
  }, [isStill]);

  useEffect(() => {
    if (work) view.current?.setWork(work);
  }, [work]);

  function press(event: KeyboardEvent) {
    const map = view.current;
    if (!map || event.metaKey || event.ctrlKey || event.altKey) return;
    const moves: Readonly<Record<string, () => void>> = {
      ArrowLeft: () => map.pan(-0.12, 0),
      ArrowRight: () => map.pan(0.12, 0),
      ArrowUp: () => map.pan(0, -0.12),
      ArrowDown: () => map.pan(0, 0.12),
      '+': () => map.zoom(0.85),
      '=': () => map.zoom(0.85),
      '-': () => map.zoom(1.18),
      q: () => map.rotate(-0.16),
      e: () => map.rotate(0.16),
      Home: onHome,
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    move();
  }

  return {
    host, labels, view, news, failed, press, isStill, isTouch, isLight, isHelped,
    chooseLight(next: boolean) {
      setHelped(false);
      setLight(next);
      view.current?.setLight(next);
    },
  };
}
