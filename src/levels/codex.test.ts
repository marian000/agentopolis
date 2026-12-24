import { expect, it } from 'vitest';
import { codex } from './codex';

it('explains every term once', () => {
  const terms = codex.map(({ term }) => term);
  expect(terms.filter((term, i) => terms.indexOf(term) !== i)).toEqual([]);
});
