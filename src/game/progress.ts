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

/** The next level opens only after the real mission of this one has a link. Visitors have no missions. */
export function isFinished(game: Progress, level: PlayableLevel): boolean {
  return isPassed(game, level) && (game.visiting || isProjectLink(game.missions[level]));
}

export const isOpen = (game: Progress, level: PlayableLevel) =>
  game.visiting || LEVELS.filter((earlier) => earlier < level).every((earlier) => isFinished(game, earlier));

/** The first level that still needs work, or null when the whole city is done. */
export const nextLevel = (game: Progress) => LEVELS.find((level) => !isFinished(game, level)) ?? null;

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
