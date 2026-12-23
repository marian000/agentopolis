import { describe, expect, it } from 'vitest';
import { tokenId, tokenize } from './tokenizer';

describe('tokenize', () => {
  it('cuts text into words, single digits and symbols', () => {
    expect(tokenize('My car shakes at 90 km/h.')).toEqual(
      ['My', ' car', ' shakes', ' at', ' 9', '0', ' km', '/', 'h', '.'],
    );
  });

  it('cuts long words into pieces', () => {
    expect(tokenize('Unbelievable suspension!')).toEqual(
      ['Unbel', 'ievab', 'le', ' suspe', 'nsion', '!'],
    );
  });

  it.each(['', ' ', '  two  spaces ', 'line\nbreak\t', 'mașină și țeavă', 'ok 👍🏽 100%', '𝒜𝒷𝒸𝒹𝑒𝒻𝑔𝒽', '٣ cafés'])(
    'loses no text: %j',
    (text) => {
      expect(tokenize(text).join('')).toBe(text);
    },
  );
});

it('gives a token the same id every time', () => {
  expect(tokenId(' car')).toBe(tokenId(' car'));
  expect(tokenId(' car')).not.toBe(tokenId('car'));
});
