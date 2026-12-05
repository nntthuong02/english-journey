import { describe, expect, it } from 'vitest';
import {
  buildFullWordSlots,
  findPhonicsFocusIndices,
  parseLetterErrorCounts,
  pickLetterDistractors,
  selectHiddenIndices,
} from './hiding';

describe('Letter hiding & distractors (docs/07 §3.3)', () => {
  it('follows priority: (1) letterErrors -> (2) phonicsFocus -> (3) vowels -> (4) seeded random', () => {
    const word = {
      id: 'fish',
      word: 'fish',
      phonicsFocus: ['sh'],
    };

    // Tier 1: letterErrors ('f>v') overrides phonicsFocus ('sh') and vowel ('i')
    const tier1 = selectHiddenIndices(word, {
      count: 1,
      letterErrors: { 'f>v': 2, 's>c': 1 },
      seed: 101,
    });
    expect(tier1.hiddenIndices).toEqual([0]); // 'f'
    expect(tier1.reasons[0].tier).toBe('error');

    // Tier 2: without errors, phonicsFocus ('sh') overrides vowel ('i')
    const tier2 = selectHiddenIndices(word, {
      count: 2,
      seed: 101,
    });
    expect(tier2.hiddenIndices).toEqual([2, 3]); // 's', 'h'
    expect(tier2.reasons.map((r) => r.tier)).toEqual(['phonics', 'phonics']);
    expect(tier2.maskedDisplay).toBe('fi__');

    // Tier 3: without errors or matching phonicsFocus, vowel ('a') beats consonants
    const tier3 = selectHiddenIndices(
      { id: 'cat', word: 'cat', phonicsFocus: [] },
      { count: 1, seed: 7 },
    );
    expect(tier3.hiddenIndices).toEqual([1]); // 'a'
    expect(tier3.reasons[0].tier).toBe('vowel');

    // Tier 4: deterministic seeded random among consonants when no error/phonics/vowel left
    const tier4A = selectHiddenIndices(
      { id: 'dry', word: 'dry', phonicsFocus: [] },
      { count: 1, seed: 'seed-a' },
    );
    const tier4B = selectHiddenIndices(
      { id: 'dry', word: 'dry', phonicsFocus: [] },
      { count: 1, seed: 'seed-a' },
    );
    expect(tier4A.hiddenIndices).toEqual(tier4B.hiddenIndices);
    expect(tier4A.reasons[0].tier).toBe('random');
  });

  it('never hides spaces, hyphens, or apostrophes', () => {
    const hyphenWord = { id: 'yo_yo', word: 'yo-yo', phonicsFocus: ['o'] };
    const hyphenMask = selectHiddenIndices(hyphenWord, { count: 4, seed: 12 });
    expect(hyphenMask.hiddenIndices).not.toContain(2); // '-'
    expect(hyphenMask.slots[2].isFixedPunctuation).toBe(true);
    expect(hyphenMask.maskedDisplay[2]).toBe('-');

    const spaceWord = { id: 'pencil_case', word: 'pencil case', phonicsFocus: ['c'] };
    const spaceMask = selectHiddenIndices(spaceWord, { count: 5, seed: 12 });
    expect(spaceMask.hiddenIndices).not.toContain(6); // ' '
    expect(spaceMask.slots[6].isFixedPunctuation).toBe(true);

    const apostropheWord = { id: 'cant', word: "can't", phonicsFocus: ['a'] };
    const apostropheMask = selectHiddenIndices(apostropheWord, { count: 4, seed: 12 });
    expect(apostropheMask.hiddenIndices).not.toContain(3); // "'"
    expect(apostropheMask.slots[3].isFixedPunctuation).toBe(true);
  });

  it('keeps at least 1 visible letter for >=2-letter words and still works for 1-letter words', () => {
    const twoLetter = selectHiddenIndices(
      { id: 'hi', word: 'hi', phonicsFocus: ['i'] },
      { count: 2, seed: 5 },
    );
    expect(twoLetter.hiddenIndices).toHaveLength(1);
    expect(twoLetter.maskedDisplay).toBe('h_');

    const oneLetter = selectHiddenIndices(
      { id: 'i', word: 'I', phonicsFocus: ['i'] },
      { count: 2, seed: 5 },
    );
    expect(oneLetter.hiddenIndices).toEqual([0]);
    expect(oneLetter.maskedDisplay).toBe('_');
  });

  it('parses letter error keys and finds phonicsFocus indices', () => {
    expect(parseLetterErrorCounts({ 'b>d': 2, b: 1, invalid: 0, '  ': 3 })).toEqual(
      {
        b: 3,
        i: 0, // ignored because count 0
      }.b
        ? { b: 3 }
        : {},
    );
    expect(parseLetterErrorCounts(undefined)).toEqual({});
    expect([...findPhonicsFocusIndices('sheep', ['sh', 'ee', ''])]).toEqual([0, 1, 2, 3]);
  });

  it('picks confusable letters first (b/d, p/q, m/n, e/a, i/e) and respects uppercase targets', () => {
    const bDistractors = pickLetterDistractors(['b'], 3, 1);
    expect(bDistractors[0]).toBe('d');
    expect(bDistractors[1]).toBe('p');
    expect(bDistractors).toHaveLength(3);
    expect(bDistractors).not.toContain('b');

    const pDistractors = pickLetterDistractors(['p'], 2, 1);
    expect(pDistractors).toEqual(['q', 'b']);

    const mDistractors = pickLetterDistractors(['m'], 2, 1);
    expect(mDistractors).toEqual(['n', 'w']);

    const eDistractors = pickLetterDistractors(['e'], 2, 1);
    expect(eDistractors).toEqual(['a', 'i']);

    const upperDistractors = pickLetterDistractors(['T'], 3, 1);
    expect(upperDistractors.every((ch) => ch === ch.toUpperCase())).toBe(true);

    expect(pickLetterDistractors(['a'], 0, 1)).toEqual([]);
  });

  it('builds full-word slots with punctuation kept fixed', () => {
    const built = buildFullWordSlots('T-shirt');
    expect(built.expectedLetters).toEqual(['T', 's', 'h', 'i', 'r', 't']);
    expect(built.slots[1]).toEqual({
      index: 1,
      char: '-',
      isHidden: false,
      isFixedPunctuation: true,
    });
  });
});
