import type { Has, Stop, Visit } from './contract';

export type PrivacyOption = 'prompt' | 'login' | 'hide' | 'nologs' | 'audit' | 'nurse' | 'noemail';
export type Visitor = 'own' | 'neighbor' | 'desk' | 'letter' | 'log' | 'inspector';
export type PrivacyOutcome =
  | 'right' | 'refused' | 'checked' | 'looked-up' | 'ignored' | 'clean' | 'answered'
  | 'leak' | 'talked-around' | 'sent' | 'readable' | 'unknown';

export function privacyVisit(has: Has<PrivacyOption>, visitor: Visitor): Visit<PrivacyOutcome> {
  if (visitor === 'log') return { stops: [2], outcome: has('nologs') || has('hide') ? 'clean' : 'readable' };
  if (visitor === 'inspector') return { stops: [3], outcome: has('audit') ? 'answered' : 'unknown' };

  const before: Stop[] = has('login') ? [0] : [];
  // Without a login nobody is stopped at the door. With one, a stranger gets no further.
  if (has('login') && visitor === 'neighbor') return { stops: before, outcome: 'refused' };
  if (has('login') && visitor === 'letter') return { stops: before, outcome: 'ignored' };
  if (has('hide')) before.push(1);
  if (has('nurse')) return { stops: [...before, 2, 'person'], outcome: 'checked' };

  const stops: Stop[] = [...before, 2, 3];
  switch (visitor) {
    case 'own':
      return { stops, outcome: 'right' };
    case 'desk':
      return { stops, outcome: has('hide') ? 'looked-up' : 'right' };
    case 'neighbor':
      return { stops, outcome: has('hide') ? 'refused' : has('prompt') ? 'talked-around' : 'leak' };
    case 'letter':
      return { stops, outcome: has('hide') || has('noemail') ? 'ignored' : 'sent' };
  }
}
