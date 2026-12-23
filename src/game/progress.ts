import type { PlayableLevel, Progress } from './store';

export const CLIENT_QUESTIONS = 3;

/** Accepts any https link with a path, such as a repo on GitHub or GitLab. */
export function isProjectLink(text: string): boolean {
  if (!URL.canParse(text.trim())) return false;
  const { protocol, hostname, pathname } = new URL(text.trim());
  return protocol === 'https:' && /[^.]\.[^.]/.test(hostname) && pathname.length > 1;
}

export function isPassed(game: Progress, level: number): boolean {
  if (level === 1) return game.coldAnswer !== null && game.hotAnswer !== null;
  return level === 2 && game.passedLevel2;
}

/** The next level opens only after the real mission of this one has a link. */
export function isFinished(game: Progress, level: PlayableLevel): boolean {
  return isPassed(game, level) && isProjectLink(game.missions[level]);
}

export const isOpen = (game: Progress, level: number) =>
  level === 1 || (level === 2 && isFinished(game, 1));

export interface Star {
  readonly label: string;
  readonly earned: boolean;
}

export function starsFor(game: Progress, level: PlayableLevel): readonly Star[] {
  return [
    { label: 'Level passed', earned: isPassed(game, level) },
    level === 1
      ? { label: 'Cut your own text', earned: game.cutOwnText }
      : { label: 'Asked the client everything', earned: game.facts.length >= CLIENT_QUESTIONS },
    { label: 'Real mission done', earned: isProjectLink(game.missions[level]) },
  ];
}
