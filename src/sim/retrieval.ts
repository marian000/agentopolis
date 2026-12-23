import { tokenize } from './tokenizer';

export interface Sentence {
  readonly text: string;
  readonly fact?: string;
  /** False when the sentence means nothing without its heading: "It costs 350 lei." */
  readonly standsAlone?: boolean;
}

export interface LibraryDocument {
  readonly id: string;
  readonly name: string;
  readonly year: number;
  /** Its facts are no longer true. */
  readonly outdated?: boolean;
  readonly sections: readonly { readonly heading: string; readonly sentences: readonly Sentence[] }[];
}

export type ChunkSize = 'document' | 'section' | 'sentence';

export interface Chunk {
  readonly id: string;
  readonly source: string;
  readonly text: string;
  readonly tokens: number;
  readonly embedding: Embedding;
  readonly facts: readonly string[];
  readonly outdatedFacts: readonly string[];
}

/** Maps a word to the meaning it stands for. */
export type Meanings = Readonly<Record<string, readonly string[]>>;
export type Embedding = readonly number[];

/**
 * Toy embedding: one number per meaning, counting the words that point to it.
 * Real models learn hundreds of numbers or more, and nobody names them.
 */
export function embed(text: string, meanings: Meanings): Embedding {
  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  return Object.values(meanings).map((list) => words.filter((word) => list.includes(word)).length);
}

/** Cosine similarity: 1 for the same direction, 0 for nothing in common. */
export function similarity(a: Embedding, b: Embedding): number {
  const dot = a.reduce((sum, value, i) => sum + value * b[i]!, 0);
  const length = Math.hypot(...a) * Math.hypot(...b);
  return length === 0 ? 0 : dot / length;
}

export function cutDocuments(
  documents: readonly LibraryDocument[],
  size: ChunkSize,
  meanings: Meanings,
): Chunk[] {
  return documents.flatMap((document) => {
    const chunk = (index: number, place: string, text: string, sentences: readonly Sentence[]): Chunk => {
      const facts = sentences.flatMap(({ fact, standsAlone = true }) =>
        fact && (standsAlone || size !== 'sentence') ? [fact] : [],
      );
      return {
        id: `${document.id}-${index}`,
        source: place ? `${document.name}, ${place}` : document.name,
        text,
        tokens: tokenize(text).length,
        embedding: embed(text, meanings),
        facts: document.outdated ? [] : facts,
        outdatedFacts: document.outdated ? facts : [],
      };
    };
    const sectionText = ({ heading, sentences }: LibraryDocument['sections'][number]) =>
      `${heading}. ${sentences.map((sentence) => sentence.text).join(' ')}`;

    switch (size) {
      case 'document':
        return [
          chunk(0, '', document.sections.map(sectionText).join(' '), document.sections.flatMap((s) => s.sentences)),
        ];
      case 'section':
        return document.sections.map((section, i) => chunk(i, section.heading, sectionText(section), section.sentences));
      case 'sentence':
        return document.sections
          .flatMap((section) => section.sentences.map((sentence) => ({ section, sentence })))
          .map(({ section, sentence }, i) => chunk(i, section.heading, sentence.text, [sentence]));
    }
  });
}

/** Below this the pieces have too little to do with the question. */
const MIN_SIMILARITY = 0.3;

export interface Found {
  readonly chunk: Chunk;
  readonly score: number;
}

/** The closest pieces first. Equal scores keep the order of the folder. */
export function search(question: string, chunks: readonly Chunk[], count: number, meanings: Meanings): Found[] {
  const wanted = embed(question, meanings);
  return chunks
    .map((chunk) => ({ chunk, score: similarity(wanted, chunk.embedding) }))
    .filter(({ score }) => score >= MIN_SIMILARITY)
    .sort((a, b) => b.score - a.score)
    .slice(0, count);
}

export interface LibraryQuestion {
  readonly id: string;
  readonly text: string;
  /** Missing when no document has the answer. */
  readonly fact?: string;
  readonly right: string;
  readonly outdated?: string;
  readonly madeUp: string;
}

export interface LibrarySetup {
  readonly documents: readonly string[];
  readonly chunkSize: ChunkSize;
  readonly pieces: number;
  readonly mayNotKnow: boolean;
}

export interface LibraryAnswer {
  readonly question: LibraryQuestion;
  readonly found: readonly Found[];
  readonly tokens: number;
  readonly correct: boolean;
  readonly reply: string;
  readonly source: string | null;
  readonly problem: 'outdated' | 'made-up' | 'not-found' | null;
}

export const NOT_SURE = 'I don’t know that. I’ll ask Costel and write back.';

export function askLibrary(
  library: { readonly documents: readonly LibraryDocument[]; readonly questions: readonly LibraryQuestion[]; readonly meanings: Meanings },
  setup: LibrarySetup,
): LibraryAnswer[] {
  const documents = library.documents.filter(({ id }) => setup.documents.includes(id));
  const chunks = cutDocuments(documents, setup.chunkSize, library.meanings);

  return library.questions.map((question) => {
    const found = search(question.text, chunks, setup.pieces, library.meanings);
    const tokens = found.reduce((sum, { chunk }) => sum + chunk.tokens, 0);
    const { fact } = question;
    const base = { question, found, tokens, source: null };

    const old = fact && found.find(({ chunk }) => chunk.outdatedFacts.includes(fact));
    if (old) {
      return { ...base, correct: false, reply: question.outdated ?? question.madeUp, source: old.chunk.source, problem: 'outdated' };
    }
    const good = fact && found.find(({ chunk }) => chunk.facts.includes(fact));
    if (good) return { ...base, correct: true, reply: question.right, source: good.chunk.source, problem: null };
    if (!setup.mayNotKnow) return { ...base, correct: false, reply: question.madeUp, problem: 'made-up' };
    return fact
      ? { ...base, correct: false, reply: NOT_SURE, problem: 'not-found' }
      : { ...base, correct: true, reply: question.right, problem: null };
  });
}

export const averageTokens = (answers: readonly LibraryAnswer[]) =>
  answers.reduce((sum, answer) => sum + answer.tokens, 0) / Math.max(1, answers.length);
