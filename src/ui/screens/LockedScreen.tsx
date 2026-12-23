import type { ReactNode } from 'react';
import type { Route } from '../route';
import { LinkButton } from '../parts';

const reasons: Readonly<Record<string, { title: string; text: string; to: Route; action: string }>> = {
  'level-2': {
    title: 'Level 2 is still closed',
    text: 'Pass level 1, then add the link to your real mission in its report.',
    to: '#/report/1',
    action: 'Go to the level 1 report',
  },
  'report-1': {
    title: 'No report yet',
    text: 'Finish level 1 first.',
    to: '#/level/1',
    action: 'Go to level 1',
  },
  'report-2': {
    title: 'No report yet',
    text: 'Pass level 2 first.',
    to: '#/level/2',
    action: 'Go to level 2',
  },
  'no-run': {
    title: 'Nothing to trace yet',
    text: 'Run the simulation in level 2 first. Then you can follow any truck, step by step.',
    to: '#/level/2',
    action: 'Go to level 2',
  },
};

export function LockedScreen({ reason }: { reason: keyof typeof reasons }): ReactNode {
  const { title, text, to, action } = reasons[reason]!;
  return (
    <div className="screen on-blue locked">
      <h1>{title}</h1>
      <p>{text}</p>
      <div className="row">
        <LinkButton to={to} tone="yellow">{action}</LinkButton>
        <LinkButton to="#/city" tone="light">Your city</LinkButton>
      </div>
    </div>
  );
}
