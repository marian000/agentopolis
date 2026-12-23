import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react';
import { isOpen, isPassed } from '../game/progress';
import { useGame, type PlayableLevel } from '../game/store';
import { levelInfo } from '../levels/level-info';
import { useHash, type Route } from './route';
import { AgentLevel } from './screens/AgentLevel';
import { CityOverview } from './screens/CityOverview';
import { ClientScreen } from './screens/ClientScreen';
import { CodexScreen } from './screens/CodexScreen';
import { ContextLevel } from './screens/ContextLevel';
import { EvalsLevel } from './screens/EvalsLevel';
import { LibraryLevel } from './screens/LibraryLevel';
import { LlmLevel } from './screens/LlmLevel';
import { ClosedLevel, NoReport, NothingToTrace } from './screens/LockedScreen';
import { ReportScreen } from './screens/ReportScreen';
import { TraceScreen } from './screens/TraceScreen';

// PixiJS is large, and only the city map needs it.
const RouterLevel = lazy(() => import('./screens/RouterLevel'));

const titles: Readonly<Record<string, string>> = {
  '#/client': 'The client',
  '#/trace': 'Trace one request',
  '#/city': 'Your city',
  '#/codex': 'AI Codex',
  ...Object.fromEntries(
    levelInfo.flatMap(({ id, name }) => [
      [`#/level/${id}`, `Level ${id}: ${name}`],
      [`#/report/${id}`, `Level ${id} report`],
    ]),
  ),
};

const levelScreens: Readonly<Record<PlayableLevel, ComponentType>> = {
  1: LlmLevel,
  2: RouterLevel,
  3: ContextLevel,
  4: LibraryLevel,
  5: AgentLevel,
  6: EvalsLevel,
};

export function App() {
  const hash = useHash();
  const game = useGame();
  // Decided once, so the first screen does not change while the player is using it.
  const [firstRoute] = useState<Route>(() => {
    const isNew = game.facts.length === 0 && game.coldAnswer === null && game.hotAnswer === null;
    return isNew ? '#/client' : '#/city';
  });
  const route: Route = Object.hasOwn(titles, hash) ? (hash as Route) : firstRoute;

  const main = useRef<HTMLElement>(null);
  const previous = useRef(route);
  useEffect(() => {
    document.title = `${titles[route]} | Agentopolis`;
    if (previous.current === route) return;
    previous.current = route;
    window.scrollTo(0, 0);
    main.current?.focus();
  }, [route]);

  function screen() {
    switch (route) {
      case '#/client':
        return <ClientScreen />;
      case '#/trace':
        return game.lastRun ? <TraceScreen run={game.lastRun} /> : <NothingToTrace />;
      case '#/city':
        return <CityOverview />;
      case '#/codex':
        return <CodexScreen />;
    }
    const level = Number(route.slice(-1)) as PlayableLevel;
    if (route === `#/report/${level}`) {
      return isPassed(game, level) ? <ReportScreen key={level} level={level} /> : <NoReport level={level} />;
    }
    const Level = levelScreens[level];
    return isOpen(game, level) ? <Level key={level} /> : <ClosedLevel level={level} />;
  }

  return (
    <main ref={main} tabIndex={-1}>
      <Suspense fallback={<div className="screen on-blue">Loading the city…</div>}>{screen()}</Suspense>
    </main>
  );
}
