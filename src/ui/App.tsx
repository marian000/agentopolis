import { Fragment, lazy, Suspense, useEffect, useRef, type ComponentType } from 'react';
import { isDayOpen, isPassed, isWeekOver } from '../game/progress';
import { useGame, type PlayableLevel } from '../game/store';
import { contracts } from '../levels/contracts';
import { CONTRACTS, type ContractId } from '../levels/contracts/contract';
import { dayInfo, DAYS, type Day } from '../levels/frank-week';
import { levelInfo } from '../levels/level-info';
import { tr } from '../i18n/translate';
import { useFreshStart } from './Restart';
import { Strip } from './Strip';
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
import { ClosedDay, NoReport, NothingToTrace } from './screens/LockedScreen';
import { MorningScreen } from './screens/MorningScreen';
import { ReportScreen } from './screens/ReportScreen';
import { ReviewDay } from './screens/ReviewDay';
import { TraceScreen } from './screens/TraceScreen';
import { WeekScreen } from './screens/WeekScreen';
import { WeeksScreen } from './screens/WeeksScreen';
import { HolidayScreen } from './screens/HolidayScreen';
import { PartScreen } from './screens/PartScreen';
import { ChangeScreen } from './screens/ChangeScreen';
import { DistrictScreen } from './screens/DistrictScreen';
import { DoorsScreen } from './screens/DoorsScreen';
import { RolloutScreen } from './screens/RolloutScreen';
import { TwiceScreen } from './screens/TwiceScreen';
import { YesterdayScreen } from './screens/YesterdayScreen';

// PixiJS is large, and only the city map needs it.
const RouterLevel = lazy(() => import('./screens/RouterLevel'));
// three.js too, and only the screens with the 3D city use it.
const QuarterScreen = lazy(() => import('./screens/QuarterScreen'));
const PhonesScreen = lazy(() => import('./screens/PhonesScreen'));
// The simulator for grown-ups brings its own look and fonts.
const NorthlineScreen = lazy(() => import('./screens/NorthlineScreen'));
const ConstructionScreen = lazy(() => import('./screens/ConstructionScreen'));
const PilotScreen = lazy(() => import('./screens/PilotScreen'));
const BrightwaterScreen = lazy(() => import('./screens/BrightwaterScreen'));
const SummitScreen = lazy(() => import('./screens/SummitScreen'));
const KeystoneScreen = lazy(() => import('./screens/KeystoneScreen'));
const WestbridgeScreen = lazy(() => import('./screens/WestbridgeScreen'));
const BluebirdScreen = lazy(() => import('./screens/BluebirdScreen'));
const CedarScreen = lazy(() => import('./screens/CedarScreen'));
const FairviewScreen = lazy(() => import('./screens/FairviewScreen'));
const HarborScreen = lazy(() => import('./screens/HarborScreen'));
const RedwoodScreen = lazy(() => import('./screens/RedwoodScreen'));
const CareerScreen = lazy(() => import('./screens/CareerScreen'));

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
  '#/twice': 'Build it twice?',
  '#/phones': 'Both phones ring',
  '#/change': 'Someone else’s change',
  '#/doors': 'Behind closed doors',
  '#/rollout': 'One quarter',
  '#/district': 'Your district',
  '#/northline': 'Northline Freight',
  '#/construction': 'Northline Freight: the construction',
  '#/pilot': 'Northline Freight: the pilot',
  '#/brightwater': 'Brightwater Residential',
  '#/redwood': 'Redwood Print',
  '#/summit': 'Summit Home Warranty',
  '#/keystone': 'Keystone Supply',
  '#/westbridge': 'Westbridge Furniture',
  '#/bluebird': 'Bluebird Travel',
  '#/harbor': 'Harbor Appliances',
  '#/cedar': 'Cedar Basin Electric',
  '#/fairview': 'Fairview Title',
  '#/career': 'On your own',
  '#/quarter': 'The city in 3D: a first look',
  '#/trace': 'Trace one request',
  '#/city': 'Your city',
  '#/codex': 'AI Codex',
  '#/frank/week': 'Your week at Frank’s',
  ...Object.fromEntries(DAYS.map((day) => [`#/frank/${day}`, `Day ${day}: ${dayInfo[day].title}`])),
  ...Object.fromEntries(CONTRACTS.map((id) => [`#/contract/${id}`, contracts[id].client])),
  ...Object.fromEntries(
    levelInfo.flatMap(({ id, name }) => [
      [`#/level/${id}`, name],
      [`#/report/${id}`, `Report: ${name}`],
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
  // The city always knows what comes next, so it is the first screen for everybody.
  const route: Route = Object.hasOwn(titles, hash) ? (hash as Route) : '#/city';

  const main = useRef<HTMLElement>(null);
  const previous = useRef(route);
  const { count } = useFreshStart();
  const started = useRef(count);
  useEffect(() => {
    document.title = `${tr(titles[route]!)} | Agentopolis`;
    if (previous.current === route && started.current === count) return;
    previous.current = route;
    started.current = count;
    window.scrollTo(0, 0);
    main.current?.focus();
  }, [route, count]);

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
      case '#/twice':
        return <TwiceScreen />;
      case '#/phones':
        return <PhonesScreen />;
      case '#/change':
        return <ChangeScreen />;
      case '#/doors':
        return <DoorsScreen />;
      case '#/rollout':
        return <RolloutScreen />;
      case '#/district':
        return <DistrictScreen />;
      case '#/northline':
        return <NorthlineScreen />;
      case '#/construction':
        return <ConstructionScreen />;
      case '#/pilot':
        return <PilotScreen />;
      case '#/brightwater':
        return <BrightwaterScreen />;
      case '#/redwood':
        return <RedwoodScreen />;
      case '#/summit':
        return <SummitScreen />;
      case '#/keystone':
        return <KeystoneScreen />;
      case '#/westbridge':
        return <WestbridgeScreen />;
      case '#/bluebird':
        return <BluebirdScreen />;
      case '#/harbor':
        return <HarborScreen />;
      case '#/cedar':
        return <CedarScreen />;
      case '#/fairview':
        return <FairviewScreen />;
      case '#/career':
        return <CareerScreen />;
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
    return <Level key={level} />;
  }

  return (
    <>
      <Strip route={route} name={titles[route]!} />
      <main ref={main} tabIndex={-1}>
        <Suspense fallback={<div className="screen on-blue">Loading the city…</div>}><Fragment key={count}>{screen()}</Fragment></Suspense>
      </main>
    </>
  );
}
