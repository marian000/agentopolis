import { useState } from 'react';
import { closeSeason, contractWork, pickOptions, reopenContract, useGame, watchCase, type ContractWork } from '../../game/store';
import { contracts } from '../../levels/contracts';
import { CONTRACTS, programOf, questionFor, TESTS_PER_TRY, type Contract, type ContractId } from '../../levels/contracts/contract';
import { clientSays, seasonStory } from '../../levels/contracts/story';
import type { Story } from '../../levels/frank-stories';
import { caseScene, seasonScene, visitOf } from '../../map/job';
import { creditsFor, hoursLeft, isSafe, pick, runJob, type Season } from '../../sim/contracts/contract';
import { JobMap } from '../contracts/JobMap';
import { Portrait } from '../contracts/Portrait';
import { Hours, Money, PlanCard, PlayFrame, Playing, useScene } from '../frank/DayFrame';
import { signed } from '../format';
import { Help, useHintsUsed } from '../help/Help';
import { LinkButton } from '../parts';
import { openJobs } from '../../game/practice';
import { NextStop } from '../road/NextStop';

type Phase = 'plan' | 'playing' | 'result';

export function ContractScreen({ id }: { id: ContractId }) {
  const contract = contracts[id];
  const work = useGame((game) => game.contracts[id]) ?? contractWork(useGame.getState(), id);
  const { picked, seen, played } = work;
  const { scene, play, skip, clear } = useScene();
  const [phase, setPhase] = useState<Phase>(played ? 'result' : 'plan');
  const [season, setSeason] = useState<Season>(played ?? 'now');
  // The contract opens on its problem, already on the map.
  const [followed, setFollowed] = useState<string | null>(picked.length ? null : contract.opening);
  const [arrived, setArrived] = useState(true);
  const [place, setPlace] = useState<string | null>(null);
  const [line, setLine] = useState<string | null>(null);

  const keyFor = (one: string) => `${one}:${[...picked].sort().join(',')}`;
  const testsLeft = TESTS_PER_TRY - work.tests;

  function change(option: string) {
    pickOptions(id, pick(contract, picked, option));
    setFollowed(null);
    setPlace(null);
    setLine(null);
    clear();
  }

  function follow(one: string) {
    watchCase(id, keyFor(one));
    setPlace(null);
    setLine(null);
    setFollowed(one);
    setArrived(false);
    play(caseScene(contract, picked, one), () => setArrived(true));
  }

  function run(next: Season) {
    setSeason(next);
    setFollowed(null);
    setPlace(null);
    setLine(null);
    setPhase('playing');
    play(seasonScene(contract, picked, next), () => {
      closeSeason(id, next);
      setPhase('result');
    });
  }

  function again() {
    clear();
    reopenContract(id);
    setSeason('now');
    setPlace(null);
    setPhase('plan');
  }

  function story(): Story {
    if (place !== null) {
      const { name, about } = place === 'shop' ? contract.shop : place === 'office' ? contract.office! : contract.buildings[Number(place)]!;
      return { tone: 'plain', title: name, text: about };
    }
    if (line !== null) return { tone: 'plain', title: 'What this line does', text: contract.program.find(({ code }) => code === line)!.means };
    if (phase === 'result') return seasonStory(contract, picked, season);
    if (phase === 'playing') return { tone: 'plain', title: season === 'now' ? 'It is running' : 'One month later', text: season === 'now' ? 'Watch where they stop, and which mark they get.' : contract.later };
    if (followed) {
      const { name, note } = contract.cases[followed]!;
      return arrived ? contract.outcomes[visitOf(contract, picked, followed).outcome]! : { tone: 'plain', title: name, text: `${note}. Where does it go?` };
    }
    return { tone: 'plain', title: 'The plan changed', text: 'Follow somebody to see what happens now.' };
  }

  return (
    <PlayFrame
      head={<Head contract={contract} work={work} />}
      face={<Portrait name={contract.person} look={contract.portrait} />}
      quote={phase === 'result' ? clientSays(contract, picked, season) : contract.quote}
      story={story()}
      phase={phase}
      help={
        <Help
          tour="contract"
          puzzle={id}
          picked={picked}
          nameOf={(option) => contract.options[option]!.name}
          active={phase === 'plan'}
          signals={{ followed: arrived ? followed : null, picked: picked.join() }}
        />
      }
      trayLabel={phase === 'plan' ? 'Your plan' : phase === 'playing' ? 'It is running' : 'How it went'}
      forecast={
        <>
          {(phase === 'plan' || season === 'now') && (
            <>
              <h2>Now</h2>
              <p>{contract.now}</p>
            </>
          )}
          {(phase === 'plan' || season === 'later') && (
            <>
              <h2>Later</h2>
              <p>{contract.later}</p>
            </>
          )}
        </>
      }
      map={
        <JobMap
          contract={contract}
          picked={picked}
          chosen={place}
          onName={(name) => setPlace(name === place ? null : name)}
          parked={phase === 'plan' && followed ? caseScene(contract, picked, followed, true) : undefined}
          scene={scene}
        />
      }
    >
      {phase === 'plan' && (
        <>
          <Plan contract={contract} picked={picked} line={line} onPick={change} onLine={(code) => { setPlace(null); setLine(code === line ? null : code); }} />
          <div className="tray-side">
            <div className="tray-title">
              <h2>{contract.casesTitle}</h2>
              <span>
                Tests left: <b>{testsLeft}</b>
              </span>
            </div>
            <div className="rehearse" data-tour="cases">
              {Object.entries(contract.cases).map(([one, { name, note }]) => {
                const old = seen.includes(keyFor(one));
                return (
                  <button key={one} type="button" aria-pressed={followed === one} disabled={!old && testsLeft < 1} onClick={() => follow(one)}>
                    <b>{name}</b>
                    <small>{old ? 'Seen, watch again for free' : note}</small>
                  </button>
                );
              })}
            </div>
            <button type="button" className="button yellow" data-tour="run" onClick={() => run('now')}>
              Run it
            </button>
          </div>
        </>
      )}
      {phase === 'playing' && (
        <Playing
          title={season === 'now' ? 'It is running' : 'One month later'}
          text="One car or truck stands for a few cases. A tick is good, a cross is harm, a clock is somebody who waits."
          onSkip={skip}
        />
      )}
      {phase === 'result' && <Result contract={contract} work={work} season={season} onLater={() => run('later')} onAgain={again} />}
    </PlayFrame>
  );
}

function Head({ contract, work: { picked, played } }: { contract: Contract; work: ContractWork }) {
  const game = useGame();
  // Only the clients the player has met. The one on the screen is always there.
  const tabs = CONTRACTS.filter((one) => one === contract.id || openJobs(game).some(({ id }) => id === one));
  const credits = played ? creditsFor(contract, picked)[played] : contract.start;
  return (
    <header className="day-head">
      <h1>{contract.client}: {contract.title.toLowerCase().replace('saturday', 'Saturday')}</h1>
      <span>
        Credits <b>{signed(credits)}</b>
      </span>
      <nav aria-label="Contracts">
        {tabs.length > 1 && tabs.map((one, i) => (
          <a key={one} href={`#/contract/${one}`} aria-label={`Contract ${i + 1}: ${contracts[one].client}`} title={contracts[one].client} aria-current={one === contract.id ? 'page' : undefined}>
            {i + 1}
          </a>
        ))}
        <a href="#/codex">Codex</a>
        <a href="#/city">Your city</a>
      </nav>
    </header>
  );
}

function Plan({ contract, picked, line, onPick, onLine }: {
  contract: Contract;
  picked: readonly string[];
  line: string | null;
  onPick: (option: string) => void;
  onLine: (code: string) => void;
}) {
  const [tab, setTab] = useState<'tools' | 'program'>('tools');
  const left = hoursLeft(contract, picked);
  const card = (option: string) => {
    const info = contract.options[option]!;
    return (
      <PlanCard
        key={option}
        {...info}
        on={picked.includes(option)}
        disabled={hoursLeft(contract, pick(contract, picked, option)) < 0}
        onClick={() => onPick(option)}
      />
    );
  };
  const options = Object.keys(contract.options);
  return (
    <div className="tray-main" data-tour="decisions">
      <div className="tray-title">
        <div className="tabs" data-tour="program">
          <button type="button" aria-pressed={tab === 'tools'} onClick={() => setTab('tools')}>
            Your decisions
          </button>
          <button type="button" aria-pressed={tab === 'program'} onClick={() => setTab('program')}>
            What the agents changed
          </button>
        </div>
        <Hours left={left} all={contract.hours} />
      </div>
      {tab === 'program' ? (
        <Program contract={contract} picked={picked} line={line} onLine={onLine} />
      ) : contract.groups ? (
        <div className="plan-groups">
          {Object.entries(contract.groups).map(([group, title]) => (
            <div key={group} role="group" aria-label={title}>
              <h3>{title}</h3>
              <div>{options.filter((option) => contract.options[option]!.group === group).map(card)}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="plan-cards tools">{options.map(card)}</div>
      )}
    </div>
  );
}

/** The program as a diff against the day the client called. */
function Program({ contract, picked, line, onLine }: {
  contract: Contract;
  picked: readonly string[];
  line: string | null;
  onLine: (code: string) => void;
}) {
  const before = programOf(contract, []);
  const after = programOf(contract, picked);
  return (
    <>
      <div className="diff program" role="group" aria-label="The program, line by line">
        {contract.program
          .filter((one) => before.includes(one) || after.includes(one))
          .map((one) => {
            const kind = !before.includes(one) ? 'added' : !after.includes(one) ? 'removed' : 'same';
            const label = kind === 'added' ? 'Added: ' : kind === 'removed' ? 'Removed: ' : '';
            return (
              <button key={one.code} type="button" className={kind} aria-pressed={line === one.code} aria-label={label ? label + one.code.trim() : undefined} onClick={() => onLine(one.code)}>
                <code>
                  {kind === 'added' ? '+ ' : kind === 'removed' ? '− ' : '  '}
                  {one.code}
                </code>
              </button>
            );
          })}
      </div>
      <p>This is Python. You do not have to write it: click a line to read what it does.</p>
    </>
  );
}

function Result({ contract, work: { picked, best }, season, onLater, onAgain }: {
  contract: Contract;
  work: ContractWork;
  season: Season;
  onLater: () => void;
  onAgain: () => void;
}) {
  const hintsUsed = useHintsUsed(contract.id);
  if (!isSafe(contract, picked)) {
    return (
      <div className="day-result">
        <div>
          <h2>Not like this</h2>
          <p>{contract.person} stopped it. Nothing is lost: change your plan and run it again.</p>
        </div>
        <button type="button" className="button yellow" onClick={onAgain}>
          Change the plan
        </button>
      </div>
    );
  }
  return (
    <div className="day-result">
      <div>
        {season === 'now' ? (
          <>
            <h2>{hintsUsed ? `It works today. Hints used: ${hintsUsed}` : 'It works today'}</h2>
            <p>
              <b>New word: {contract.concept}.</b> {contract.learned}
            </p>
          </>
        ) : (
          <>
            <h2>Think about it</h2>
            <p>{questionFor(contract, picked)}</p>
            <p>
              Your records: <b>{signed(best.now ?? 0)}</b> now, <b>{signed(best.later ?? 0)}</b> later. The plan that earns most now is not the one that earns most later.
            </p>
            <details>
              <summary>What we simplified</summary>
              <p>{contract.simplified} All people and numbers are made up.</p>
            </details>
          </>
        )}
      </div>
      <Money lines={runJob(contract, picked, season).money} />
      <div className="ending">
        {season === 'later' && <NextStop after={contract.id} />}
        <div className="row">
          {season === 'now' ? (
            <button type="button" className="button yellow" onClick={onLater}>
              Play next month
            </button>
          ) : (
            <LinkButton to="#/city">Your city</LinkButton>
          )}
          <button type="button" className="button light-blue" onClick={onAgain}>
            I have a better idea
          </button>
        </div>
      </div>
    </div>
  );
}
