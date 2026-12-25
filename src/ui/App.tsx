import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react';
import { isDayOpen, isOpen, isPassed, isWeekOver } from '../game/progress';
import { useGame, type PlayableLevel } from '../game/store';
import { contracts } from '../levels/contracts';
import { CONTRACTS, type ContractId } from '../levels/contracts/contract';
import { dayInfo, DAYS, type Day } from '../levels/frank-week';
import { levelInfo } from '../levels/level-info';
import { tr } from '../i18n/translate';
import { useHash, type Route } from './route';
import { AgentLevel } from './screens/AgentLevel';
import { BillDay } from './screens/BillDay';
import { CityOverview } from './screens/CityOverview';
import { ClientScreen } from './screens/ClientScreen';
import { CodexScreen } from './screens/CodexScreen';
import { ContextLevel } from './screens/ContextLevel';
import { ContractScreen } from './screens/ContractScreen';
import { DealScreen } from './screens/DealScreen';
import { DebugScreen } from './screens/DebugScreen';
import { DeskDay } from './screens/DeskDay';
import { EvalsLevel } from './screens/EvalsLevel';
import { FirmScreen } from './screens/FirmScreen';
import { IncidentScreen } from './screens/IncidentScreen';
import { LibraryLevel } from './screens/LibraryLevel';
import { LlmLevel } from './screens/LlmLevel';
import { ClosedDay, ClosedLevel, NoReport, NothingToTrace } from './screens/LockedScreen';
import { MorningScreen } from './screens/MorningScreen';
import { ReportScreen } from './screens/ReportScreen';
import { ReviewDay } from './screens/ReviewDay';
import { TraceScreen } from './screens/TraceScreen';
import { WeekScreen } from './screens/WeekScreen';
import { WeeksScreen } from './screens/WeeksScreen';
import { HolidayScreen } from './screens/HolidayScreen';
import { PartScreen } from './screens/PartScreen';
import { YesterdayScreen } from './screens/YesterdayScreen';

// PixiJS is large, and only the city map needs it.
const RouterLevel = lazy(() => import('./screens/RouterLevel'));
// three.js too, and only the first look at the 3D city uses it.
const QuarterScreen = lazy(() => import('./screens/QuarterScreen'));

const titles: Readonly<Record<string, string>> = {
  '#/client': 'The client',
  '#/incident': 'The phone rings',
  '#/deal': 'What do you promise?',
  '#/firm': 'Your firm',
  '#/debug': 'Find the line',
  '#/morning': 'A morning at Frank’s',
  '#/weeks': 'Your first four weeks',
  '#/yesterday': 'It worked yesterday',
  '#/holiday': 'The holiday',
  '#/part': 'The wrong part',
  '#/quarter': 'The city in 3D: a first look',
  '#/trace': 'Trace one request',
  '#/city': 'Your city',
  '#/codex': 'AI Codex',
  '#/frank/week': 'Your week at Frank’s',
  ...Object.fromEntries(DAYS.map((day) => [`#/frank/${day}`, `Day ${day}: ${dayInfo[day].title}`])),
  ...Object.fromEntries(CONTRACTS.map((id) => [`#/contract/${id}`, contracts[id].client])),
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

const dayScreens: Readonly<Record<Day, ComponentType>> = { 1: DeskDay, 2: ReviewDay, 3: BillDay };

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
    document.title = `${tr(titles[route]!)} | Agentopolis`;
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
      case '#/incident':
        return <IncidentScreen />;
      case '#/deal':
        return <DealScreen />;
      case '#/firm':
        return <FirmScreen />;
      case '#/debug':
        return <DebugScreen />;
      case '#/morning':
        return <MorningScreen />;
      case '#/weeks':
        return <WeeksScreen />;
      case '#/yesterday':
        return <YesterdayScreen />;
      case '#/holiday':
        return <HolidayScreen />;
      case '#/part':
        return <PartScreen />;
      case '#/quarter':
        return <QuarterScreen />;
      case '#/codex':
        return <CodexScreen />;
      case '#/frank/week':
        return isWeekOver(game) ? <WeekScreen /> : <ClosedDay />;
      case '#/frank/1':
      case '#/frank/2':
      case '#/frank/3': {
        const day = Number(route.slice(-1)) as Day;
        const Screen = dayScreens[day];
        return isDayOpen(game, day) ? <Screen key={route} /> : <ClosedDay />;
      }
    }
    const contract = CONTRACTS.find((id): id is ContractId => route === `#/contract/${id}`);
    if (contract) return <ContractScreen key={contract} id={contract} />;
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
