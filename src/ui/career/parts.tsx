import type { Draft } from '../../game/career';
import { nameOf, paperOf } from '../../levels/career';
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
