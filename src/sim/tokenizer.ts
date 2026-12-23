/**
 * Toy tokenizer. Real ones learn their pieces from huge amounts of text;
 * this one cuts long words every few letters so the idea is easy to see.
 */
const LONGEST_WHOLE_WORD = 6;
const PIECE_LENGTH = 5;
const VOCABULARY_SIZE = 49999;

/** Cuts text into tokens. Joining the tokens gives back the exact text. */
export function tokenize(text: string): string[] {
  const parts = text.match(/ ?\p{L}+| ?\d|[^\p{L}\d\s]|\s/gu) ?? [];
  return parts.flatMap((part) => {
    const space = part.length > 1 && part.startsWith(' ') ? ' ' : '';
    const letters = Array.from(part.slice(space.length));
    if (letters.length <= LONGEST_WHOLE_WORD) return [part];

    const pieces: string[] = [];
    for (let i = 0; i < letters.length; i += PIECE_LENGTH) {
      pieces.push(letters.slice(i, i + PIECE_LENGTH).join(''));
    }
    pieces[0] = space + pieces[0];
    return pieces;
  });
}

/** The number the model sees instead of the text. A hash, so two tokens can rarely share one. */
export function tokenId(token: string): number {
  let hash = 7;
  for (const character of token) hash = (hash * 31 + character.codePointAt(0)!) % VOCABULARY_SIZE;
  return hash;
}
