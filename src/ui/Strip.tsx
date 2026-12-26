import { placeOf } from '../game/road';
import { road } from '../levels/road';
import { HelpSlot } from './help/Help';
import { LanguageSwitch } from './parts';
import type { Route } from './route';

/** The same strip on top of every screen: where you are, help, the Codex and the city. What belongs to one job stays in the row below it. */
export function Strip({ route }: { route: Route }) {
  const place = placeOf(route);
  const here = (address: Route) => (route === address ? 'page' : undefined);
  return (
    <div className="top-strip">
      <p>
        {place === 'practice' ? (
          <>
            <b>Practice</b> <span>This money does not reach your firm.</span>
          </>
        ) : place ? (
          <>
            <b>{'level' in place ? 'Lesson' : 'Your story'}</b> <span>Stop {road.indexOf(place) + 1} of {road.length}</span>
          </>
        ) : (
          <b lang="en">Agentopolis</b>
        )}
      </p>
      <nav aria-label="On every screen">
        <HelpSlot />
        {(route === '#/city' || route === '#/quarter') && <LanguageSwitch />}
        <a href="#/codex" aria-current={here('#/codex')}>AI Codex</a>
        <a href="#/city" aria-current={here('#/city')}>Your city</a>
      </nav>
    </div>
  );
}
