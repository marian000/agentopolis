import { lineNote, NEW_DATE } from '../../levels/twice';
import type { Line } from '../../sim/twice';

/** One line as the supplier printed it. The numbers stay as they are in every language, because the comma is a part of the puzzle. */
export function Slip({ line }: { line: Line }) {
  const note = lineNote(line);
  return (
    <span className="twice-slip">
      <span lang="en">{line.each ? `${line.pieces} x ${line.each}` : line.pieces}</span>
      <span>{line.what}</span>
      <span lang="en">{line.price}</span>
      {note && <i>{note}</i>}
      {line.newDate && <i lang="en">{NEW_DATE}</i>}
    </span>
  );
}
