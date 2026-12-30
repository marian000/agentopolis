import { useEffect, useRef, useState } from 'react';
import type { Draft } from '../../game/career';
import { moneyText, nameOf, paperOf } from '../../levels/career';
import { prefersReducedMotion } from '../browser';
import type { Fact, Seen, SeenFirm, Step } from '../../sim/career';

export type Page = 'month' | 'systems' | 'record';
/** What every page of the career gets. A page may draw only `seen`. */
export interface Desk {
  readonly seen: Seen;
  readonly draft: Draft;
  /** What it would cost, in hours. */
  readonly hours: (step: Step) => number;
  readonly act: (step: Step) => boolean;
  readonly go: (page: Page) => void;
}
export const Name = ({ firm }: { firm: Pick<SeenFirm, 'id' | 'kind' | 'face'> }) => <b lang="en">{nameOf(firm)}</b>;
/** Nothing chosen yet, for a letter that has just been opened. */
export const noOffer = { scope: null, check: false, piece: null, base: null, keep: null, sure: null } as const;
export const monthName = (month: number) => `Month ${month + 1}`;

const Clock = ({ day, clock }: { day: string; clock: string }) => <td><span>{day}</span> <span lang="en">{clock}</span></td>;

/** What somebody would really see. The counting is left to the player. */
export function PaperView({ firm, fact }: { firm: SeenFirm; fact: Fact }) {
  const paper = paperOf(firm, fact, firm.facts[fact]!);
  switch (paper.kind) {
    case 'waits':
      return (
        <table className="ca-paper">
          <thead><tr><th>Came in</th><th>Begun</th><th>Done</th></tr></thead>
          <tbody>{paper.rows.map(({ came, begun, done }, i) => <tr key={i}><Clock {...came} /><Clock {...begun} /><Clock {...done} /></tr>)}</tbody>
        </table>
      );
    case 'behind':
      return (
        <table className="ca-paper">
          <thead><tr><th>Case</th><th>The register says</th><th>What really happened</th></tr></thead>
          <tbody>{paper.rows.map(({ number, says, was }) => <tr key={number}><td lang="en">{number}</td><td>{says}</td><td>{was}</td></tr>)}</tbody>
        </table>
      );
    case 'odd': return <ol className="ca-pile">{paper.rows.map((text, i) => <li key={i}>{text}</li>)}</ol>;
    case 'final': return <p>{paper.text}</p>;
    case 'keeper':
      return (
        <table className="ca-paper">
          <thead><tr>{paper.rows.map(({ day }) => <th key={day}>{day}</th>)}</tr></thead>
          <tbody><tr>{paper.rows.map(({ day, hours }) => <td key={day}>{hours} h</td>)}</tr></tbody>
        </table>
      );
  }
}

/** Money that runs to its new amount in under half a second. */
export function Money({ amount }: { amount: number }) {
  const [shown, setShown] = useState(amount);
  const from = useRef(amount);
  useEffect(() => {
    const start = from.current;
    from.current = amount;
    if (start === amount || prefersReducedMotion()) { setShown(amount); return; }
    const began = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const part = Math.min(1, Math.max(0, now - began) / 450);
      setShown(Math.round(start + (amount - start) * (1 - (1 - part) ** 3)));
      if (part < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    // A tab in the background draws nothing, and the amount must be right there too.
    const end = setTimeout(() => setShown(amount), 600);
    return () => { cancelAnimationFrame(frame); clearTimeout(end); setShown(amount); };
  }, [amount]);
  return <>{moneyText(shown)}</>;
}
