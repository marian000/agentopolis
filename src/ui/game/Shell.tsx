import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Site } from '../../map/site/site';
import '../northline/northline.css';
import './game.css';
import { Icon, type IconName } from './icons';
import { Stage, type Tags } from './Stage';

/** How much of the scene a panel covers. On a narrow screen it stands below the scene and covers nothing. */
function useCover<T extends HTMLElement>(size: 'offsetWidth' | 'offsetHeight') {
  const panel = useRef<T>(null);
  const [cover, setCover] = useState(0);
  useEffect(() => {
    const element = panel.current;
    if (!element) return setCover(0);
    const measure = () => setCover(getComputedStyle(element).position === 'absolute' ? element[size] + 16 : 0);
    const watch = new ResizeObserver(measure);
    watch.observe(element);
    measure();
    return () => watch.disconnect();
  });
  return [panel, cover] as const;
}
/** The bar on top covers about as much as this. */
const BAR = 84;

export interface PageButton<P extends string> { readonly id: P; readonly name: string; readonly icon: IconName; readonly disabled?: boolean }
interface Props<P extends string, Id extends string> {
  readonly title: string;
  /** False when the title is a text of the game and not the name of a firm. */
  readonly isName?: boolean;
  /** Where in the story this is. */
  readonly line: ReactNode;
  /** The time that is left, in words. */
  readonly left?: ReactNode;
  /** The same as a number, so that time that has just been spent can be shown. It counts only while `line` stays. */
  readonly clock?: { readonly left: number; readonly unit: 'h' | 'min' } | undefined;
  /** How much of the work is behind the player, from 0 to 1, or a drawing of it. */
  readonly progress: number | ReactNode;
  readonly site: Site<Id>;
  readonly tags: Tags<Id>;
  readonly place: Id | null;
  readonly hour: number;
  readonly isMeeting?: boolean;
  /** What a click on a place opens. */
  readonly onPlace?: ((place: Id) => void) | undefined;
  readonly lookName: string;
  readonly pages?: readonly PageButton<P>[];
  readonly page?: P;
  readonly go?: (page: P) => void;
  /** More buttons next to the pages. */
  readonly more?: ReactNode;
  /** What stands over the buttons: Ruth, and what has been found. */
  readonly beside?: ReactNode;
  readonly says?: readonly string[];
  /** Changes whenever the work should begin at its top again. With null it stays where it is. */
  readonly view: string | null;
  /** Work that has to be compared gets more room, and the scene gets less. */
  readonly isWide?: boolean;
  readonly children: ReactNode;
}

/** The frame of every client: the workplace fills the screen, and the work stands over it. */
export function Shell<P extends string, Id extends string>({
  title, isName = true, line, left, clock, progress, site, tags, place, hour, isMeeting = false, onPlace, lookName, pages, page, go, more, beside, says = [], view, isWide, children,
}: Props<P, Id>) {
  const [panel, cover] = useCover<HTMLElement>('offsetWidth');
  const [side, below] = useCover<HTMLDivElement>('offsetHeight');
  /** In which view the player looks at the scene alone. Another view brings the work back. */
  const [away, setAway] = useState<string | null>(null);
  const isAway = away !== null && away === (view ?? 'same');
  const [spent, setSpent] = useState({ much: 0, count: 0 });
  const last = useRef({ left: clock?.left, unit: clock?.unit });
  const shown = useRef(view);

  useEffect(() => {
    const before = last.current;
    last.current = { left: clock?.left, unit: clock?.unit };
    if (clock && before.left !== undefined && before.unit === clock.unit && before.left > clock.left) setSpent(({ count }) => ({ much: Math.round((before.left! - clock.left) * 100) / 100, count: count + 1 }));
    else if (clock && before.left !== undefined && before.left < clock.left) setSpent({ much: 0, count: 0 });
  }, [clock?.left, clock?.unit]);

  useEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    setAway(null);
    if (view === null) return;
    // The work may only now come back, so this waits until it stands there.
    const wait = requestAnimationFrame(() => {
      const work = panel.current;
      work?.scrollTo(0, 0);
      // On a narrow screen the page itself scrolls, and the work begins far below the scene.
      if (work && getComputedStyle(work).position !== 'absolute') work.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(wait);
  }, [view, panel]);

  return (
    <div className={`nl nlg ${isAway ? 'away' : ''} ${isWide ? 'nlg-wide' : ''}`}>
      <Stage site={site} tags={tags} place={isAway ? null : place} isMeeting={isMeeting} hour={hour} cover={cover} under={Math.max(0, below - BAR)} onPick={onPlace && ((at) => { setAway(null); onPlace(at as Id); })} />
      <header>
        <h1 lang={isName ? 'en' : undefined}>{title}</h1>
        <p><b>{line}</b></p>
        {typeof progress === 'number' ? <div className="nlg-bar" aria-hidden="true"><u style={{ width: `${100 * Math.max(0, Math.min(1, progress))}%` }} /></div> : progress}
        {left && (
          <p className="nl-left">
            {left}
            {spent.count > 0 && <i key={spent.count} className="nlg-spent" aria-hidden="true">−{spent.much} {clock?.unit ?? 'h'}</i>}
          </p>
        )}
      </header>
      <div role="status" className="nlg-says">{says.filter(Boolean).map((text) => <p key={text}>{text}</p>)}</div>
      <div ref={side} className="nlg-side">
        {beside}
        <nav aria-label="Pages of your work">
          {pages?.map(({ id, name, icon, disabled }) => <button key={id} type="button" disabled={disabled} aria-pressed={id === page && !isAway} onClick={() => { setAway(null); go?.(id); }}><Icon name={icon} /><span>{name}</span></button>)}
          {more}
          <button type="button" className="nlg-look" aria-pressed={isAway} onClick={() => setAway(isAway ? null : view ?? 'same')}><Icon name="place" /><span>{lookName}</span></button>
        </nav>
      </div>
      {!isAway && <section ref={panel} className="nlg-work" aria-label="Your work">{children}</section>}
    </div>
  );
}
export const UNSAVED = 'Your browser keeps nothing. This work is lost when you close the tab.';
