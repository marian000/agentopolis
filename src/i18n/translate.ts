/**
 * The game is written in English, and the English text is the key. A dictionary holds the same text in another
 * language. Everything that reaches the page goes through `tr`, see `jsx-runtime.ts`, so the rules, the levels and
 * their tests know nothing about languages.
 *
 * A key can hold places: `{0}` is anything, and is translated too; `{n0}` is a number or a piece of the page.
 * `{c0}` is code or a name, and stays as it is. The translation uses the same places, and `{n0:credit|credite}` adds the right form of the word.
 */
export type Dictionary = Readonly<Record<string, string>>;
export type Language = 'en' | 'ro';

interface Pattern {
  readonly test: RegExp;
  readonly names: readonly string[];
  /** The places the translation needs. */
  readonly used: ReadonlySet<string>;
  readonly text: string;
  /** Letters outside the places. The pattern that says the most is tried first. */
  readonly weight: number;
}

interface Found {
  readonly text: string;
  readonly known: boolean;
}

/** Pieces of the page inside a text are single characters from this range. */
export const PIECE = 0xe000;
const PIECES = '\uE000-\uF8FF';
const PLACE = /\{([nc]?\d+)(?::([^{}]*))?\}/g;
const EDGES = new RegExp(`^([\\s${PIECES}]*)(.*?)([\\s${PIECES}]*)$`, 'su');
const MAX_DEPTH = 12;

let language: Language = 'en';
let exact = new Map<string, string>();
let lower = new Map<string, string>();
let patterns: readonly Pattern[] = [];
let cache = new Map<string, Found & { readonly depth: number }>();

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function toPattern(key: string, text: string): Pattern {
  const names: string[] = [];
  let source = '';
  let at = 0;
  for (const match of key.matchAll(PLACE)) {
    source += escape(key.slice(at, match.index)) + (match[1]!.startsWith('n') ? `([+−-]?[\\d.,]*\\d%?|[${PIECES}])` : '(.*?)');
    names.push(match[1]!);
    at = match.index + match[0].length;
  }
  return { test: new RegExp(`^${source}${escape(key.slice(at))}$`, 'su'), names, used: new Set([...text.matchAll(PLACE)].map((match) => match[1]!)), text, weight: key.replace(PLACE, '').length };
}

export function setDictionary(next: Language, dictionary: Dictionary) {
  language = next;
  exact = new Map(Object.entries(dictionary).filter(([key]) => !key.match(PLACE)));
  lower = new Map([...exact].map(([key, text]) => [key.toLowerCase(), text]));
  patterns = Object.entries(dictionary).filter(([key]) => key.match(PLACE)).map(([key, text]) => toPattern(key, text)).sort((a, b) => b.weight - a.weight);
  cache = new Map();
}

export const currentLanguage = () => language;

/** "LLM" stays "LLM". */
const lowerFirst = (text: string) => (/^\p{Lu}{2}/u.test(text) ? text : text.slice(0, 1).toLowerCase() + text.slice(1));
const upperFirst = (text: string) => text.slice(0, 1).toUpperCase() + text.slice(1);

/** 1,040 is written 1.040, 69.8% is written 69,8%, and $80 is written 80 $. */
const formatNumbers = (text: string) => text.replace(/\$(\d(?:[\d.,]*\d)?)/g, '$1 $$').replace(/\d{1,3}(?:,\d{3})+(?!\d)|\d+\.\d+/g, (number) => number.replace(/[.,]/g, (sign) => (sign === ',' ? '.' : ',')));

/** One credit, two credits. Romanian adds "de" from 20 on: "20 de credite", but "101 credite". */
function counted(number: string, forms: string): string {
  const [one, many] = forms.split('|') as [string, string];
  const digits = number.replace(/[^\d]/g, '');
  const amount = Number(digits);
  if (amount === 1) return `${number} ${one}`;
  if (number.includes(',')) return `${number} ${many}`;
  const rest = amount % 100;
  return `${number} ${amount >= 20 && (rest === 0 || rest >= 20) ? 'de ' : ''}${many}`;
}

function fill({ names, text }: Pattern, values: readonly string[]): string {
  return text.replace(PLACE, (_, name: string, forms?: string) => {
    const value = values[names.indexOf(name)] ?? '';
    return forms ? counted(value, forms) : value;
  });
}

function look(text: string, depth: number): Found {
  const direct = exact.get(text);
  if (direct !== undefined) return { text: direct, known: true };
  if (!/\p{L}/u.test(text)) return { text: formatNumbers(text), known: true };
  const saved = cache.get(text);
  // A text that was not found from here will not be found from deeper down either.
  if (saved && (saved.known || saved.depth <= depth)) return saved;
  const found = search(text, depth);
  cache.set(text, { ...found, depth });
  return found;
}

function search(text: string, depth: number): Found {
  // Spaces around a piece of a sentence stay where they are.
  const [, before, inner, after] = text.match(/^(\s*)(.*?)(\s*)$/su) as unknown as [string, string, string, string];
  if (before || after) {
    const found = look(inner, depth);
    return { text: before + found.text + after, known: found.known };
  }
  const inLower = lower.get(text);
  if (inLower !== undefined) return { text: lowerFirst(inLower), known: true };
  if (depth >= MAX_DEPTH) return { text, known: false };

  for (const pattern of patterns) {
    const match = pattern.test.exec(text);
    if (!match) continue;
    const values = match.slice(1).map((value, i) => (pattern.names[i]!.startsWith('c') ? { text: value, known: true } : look(value, depth + 1)));
    if (values.every(({ known }, i) => known || !pattern.used.has(pattern.names[i]!))) return { text: fill(pattern, values.map((value) => value.text)), known: true };
  }

  // A word in bold before the sentence, or a picture after it.
  const [, first, rest, last] = text.match(EDGES) as unknown as [string, string, string, string];
  if (first || last) {
    const found = look(rest, depth + 1);
    if (found.known) return { text: first + found.text + last, known: true };
  }

  // "30 bookings lost" on a bill.
  const amount = /^(\d[\d,]*) (\p{L}.*)$/su.exec(text);
  const thing = amount && look(amount[2]!, depth + 1);
  if (thing?.known) return { text: counted(formatNumbers(amount![1]!), `${thing.text}|${thing.text}`), known: true };

  const changed = lowerFirst(text);
  if (changed !== text) {
    const found = look(changed, depth + 1);
    if (found.known) return { text: upperFirst(found.text), known: true };
  }

  // A list, or a text that is written without a full stop elsewhere.
  if (/[^.]\.$/.test(text)) {
    const found = look(text.slice(0, -1), depth + 1);
    if (found.known) return { text: `${found.text}.`, known: true };
  }

  // Two texts next to each other: sentence by sentence.
  const sentences = text.split(/(?<=[.!?”:]) (?=[\p{Lu}“\d\uE000-\uF8FF])/u);
  if (sentences.length > 1) {
    for (let count = sentences.length - 1; count > 0; count--) {
      const first = look(sentences.slice(0, count).join(' '), depth + 1);
      if (!first.known) continue;
      const rest = look(sentences.slice(count).join(' '), depth + 1);
      if (rest.known) return { text: `${first.text} ${rest.text}`, known: true };
    }
  }
  return { text, known: false };
}

export const find = (text: string): Found => (language === 'en' ? { text, known: true } : look(text, 0));

/** What a player saw in English by mistake. Look at it in the console while playing: `untranslated`. */
export const untranslated = new Set<string>();

/** The text in the language of the player. What the dictionary does not know stays in English. */
export function tr(text: string): string {
  const { text: result, known } = find(text);
  if (!known) untranslated.add(text);
  return result;
}
