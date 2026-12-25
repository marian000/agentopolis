import type { ContractId } from '../levels/contracts/contract';
import type { LiveJob } from '../levels/codex';
import { DAYS, type Day } from '../levels/frank-week';
import { LEVELS, type PlayableLevel, type Progress } from './store';

export const CLIENT_QUESTIONS = 3;

/** Accepts any https link with a path, such as a repo on GitHub or GitLab. */
export function isProjectLink(text: string): boolean {
  if (!URL.canParse(text.trim())) return false;
  const { protocol, hostname, pathname } = new URL(text.trim());
  return protocol === 'https:' && /[^.]\.[^.]/.test(hostname) && pathname.length > 1;
}

export function isPassed(game: Progress, level: PlayableLevel): boolean {
  return level === 1 ? game.coldAnswer !== null && game.hotAnswer !== null : game.passed.includes(level);
}

/** Passing a level opens the next one. The real missions are extra. Visitors can go anywhere. */
export const isOpen = (game: Progress, level: PlayableLevel) =>
  game.visiting || LEVELS.filter((earlier) => earlier < level).every((earlier) => isPassed(game, earlier));

/** The first level that is not passed, or null when the whole city is done. */
export const nextLevel = (game: Progress) => LEVELS.find((level) => !isPassed(game, level)) ?? null;

/** A day at Frank's opens when the ones before it are over. */
export const isDayOpen = ({ frank }: Progress, day: Day) =>
  DAYS.filter((earlier) => earlier < day).every((earlier) => frank.closed.includes(earlier));

/** The first day that is not over, or null when the week is. */
export const nextDay = ({ frank }: Progress) => DAYS.find((day) => !frank.closed.includes(day)) ?? null;

export const isWeekOver = ({ frank }: Progress) => frank.closed.length === 3;

/** A contract is done after its first season. The later one is for the record. */
export const isContractDone = ({ contracts }: Progress, id: ContractId) => (contracts[id]?.best.now ?? null) !== null;

const isPlayed = (best: object) => Object.values(best).some((one) => one !== null);

export function isLiveDone({ incident, deal, firm, debug, morning, weeks, yesterday, holiday, part }: Progress, job: LiveJob): boolean {
  switch (job) {
    case 'incident':
      return incident.finished > 0;
    case 'deal':
      return isPlayed(deal.best);
    case 'firm':
      return firm.best.now !== null;
    case 'debug':
      return isPlayed(debug.best);
    case 'morning':
      return morning.solved.length > 0;
    case 'weeks':
      return weeks.finished > 0;
    case 'yesterday':
      return yesterday.finished > 0;
    case 'holiday':
      return holiday.finished > 0;
    case 'part':
      return part.finished > 0;
  }
}

export interface Star {
  readonly label: string;
  readonly earned: boolean;
}

/** One star per level for looking further than needed. */
function curiosityStar(game: Progress, level: PlayableLevel): Star {
  switch (level) {
    case 1:
      return { label: 'Cut your own text', earned: game.cutOwnText };
    case 2:
      return { label: 'Asked the client everything', earned: game.facts.length >= CLIENT_QUESTIONS };
    case 3:
      return { label: 'Nothing useless in the window', earned: game.curious.includes(3) };
    case 4:
      return { label: 'Checked every source', earned: game.curious.includes(4) };
    case 5:
      return { label: 'Read every trace', earned: game.curious.includes(5) };
    case 6:
      return { label: 'Opened a failed test', earned: game.curious.includes(6) };
  }
}

export function starsFor(game: Progress, level: PlayableLevel): readonly Star[] {
  return [
    { label: 'Level passed', earned: isPassed(game, level) },
    curiosityStar(game, level),
    ...(game.visiting ? [] : [{ label: 'Real mission done', earned: isProjectLink(game.missions[level]) }]),
  ];
}
