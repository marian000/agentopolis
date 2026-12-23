import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { isOpen, isPassed } from '../game/progress';
import { useGame } from '../game/store';
import { useHash, type Route } from './route';
import { CityOverview } from './screens/CityOverview';
import { ClientScreen } from './screens/ClientScreen';
import { CodexScreen } from './screens/CodexScreen';
import { LlmLevel } from './screens/LlmLevel';
import { LockedScreen } from './screens/LockedScreen';
import { ReportScreen } from './screens/ReportScreen';
import { TraceScreen } from './screens/TraceScreen';

// PixiJS is large, and only the city map needs it.
const RouterLevel = lazy(() => import('./screens/RouterLevel'));

const titles: Readonly<Record<Route, string>> = {
  '#/client': 'The client',
  '#/level/1': 'Level 1: Inside the LLM',
  '#/level/2': 'Level 2: Model router',
  '#/trace': 'Trace one request',
  '#/report/1': 'Level 1 report',
  '#/report/2': 'Level 2 report',
  '#/city': 'Your city',
  '#/codex': 'AI Codex',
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
      case '#/level/1':
        return <LlmLevel />;
      case '#/level/2':
        return isOpen(game, 2) ? <RouterLevel /> : <LockedScreen reason="level-2" />;
      case '#/trace':
        return game.lastRun ? <TraceScreen run={game.lastRun} /> : <LockedScreen reason="no-run" />;
      case '#/report/1':
        return isPassed(game, 1) ? <ReportScreen key={1} level={1} /> : <LockedScreen reason="report-1" />;
      case '#/report/2':
        return isPassed(game, 2) ? <ReportScreen key={2} level={2} /> : <LockedScreen reason="report-2" />;
      case '#/city':
        return <CityOverview />;
      case '#/codex':
        return <CodexScreen />;
    }
  }

  return (
    <main ref={main} tabIndex={-1}>
      <Suspense fallback={<div className="screen on-blue">Loading the city…</div>}>{screen()}</Suspense>
    </main>
  );
}
