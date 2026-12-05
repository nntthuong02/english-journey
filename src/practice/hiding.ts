import type { Word } from '../content/types';
import { createRng, type SeedInput } from './random';
import type { HiddenSlotReason, HiddenWordMask, HidingPriorityTier, WordSlot } from './types';

const ASCII_LETTER_RE = /^[a-zA-Z]$/;
const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

/**
 * Confusable letters per docs/07_ARCHITECTURE.md §3.3 (b/d, p/q, m/n, e/a, i/e)
 * plus common Grade 1 look-alike / sound-alike letters.
 */
export const CONFUSABLE_LETTERS: Readonly<Record<string, readonly string[]>> = {
  b: ['d', 'p'],
  d: ['b', 't'],
  p: ['q', 'b'],
  q: ['p', 'g'],
  m: ['n', 'w'],
  n: ['m', 'u'],
  e: ['a', 'i'],
  a: ['e', 'o'],
  i: ['e', 'l'],
  o: ['a', 'u'],
  u: ['o', 'n'],
  c: ['k', 's'],
  k: ['c', 't'],
  s: ['c', 'z'],
  g: ['j', 'q'],
  j: ['g', 'i'],
  f: ['v', 't'],
  v: ['f', 'w'],
  w: ['m', 'v'],
  t: ['d', 'l'],
  l: ['i', 't'],
  r: ['n', 'l'],
  h: ['n', 'b'],
  x: ['z', 's'],
  y: ['i', 'v'],
  z: ['s', 'x'],
};

/**
 * Frequent English letters used to round out letter tile choices & mini keyboards.
 */
export const COMMON_LETTERS: readonly string[] = [
  'e',
  'a',
  't',
  'o',
  'i',
  'n',
  's',
  'r',
  'l',
  'c',
  'd',
  'p',
  'm',
  'b',
  'u',
  'h',
  'g',
  'f',
];

export function isAsciiLetter(char: string): boolean {
  return ASCII_LETTER_RE.test(char);
}

/**
 * Aggregates WordProgressRecord.letterErrors (supports both "b>d" and "b" key formats)
 * into a lowercase expected-letter frequency map.
 */
export function parseLetterErrorCounts(
  letterErrors: Readonly<Record<string, number>> | undefined,
): Record<string, number> {
  const counts: Record<string, number> = {};
  if (!letterErrors) {
    return counts;
  }

  for (const [rawKey, count] of Object.entries(letterErrors)) {
    if (!Number.isFinite(count) || count <= 0) {
      continue;
    }
    const leftSide = rawKey.includes('>') ? rawKey.split('>')[0] : rawKey;
    for (const ch of leftSide.trim().toLowerCase()) {
      if (isAsciiLetter(ch)) {
        counts[ch] = (counts[ch] ?? 0) + count;
      }
    }
  }
  return counts;
}

/**
 * Finds all character indices in wordText belonging to any phonicsFocus token.
 */
export function findPhonicsFocusIndices(
  wordText: string,
  phonicsFocus: readonly string[],
): Set<number> {
  const indices = new Set<number>();
  const lowerWord = wordText.toLowerCase();

  for (const token of phonicsFocus) {
    const clean = token.trim().toLowerCase();
    if (clean.length === 0) {
      continue;
    }
    let start = 0;
    while (start <= lowerWord.length - clean.length) {
      const found = lowerWord.indexOf(clean, start);
      if (found === -1) {
        break;
      }
      for (let offset = 0; offset < clean.length; offset += 1) {
        if (isAsciiLetter(wordText[found + offset] ?? '')) {
          indices.add(found + offset);
        }
      }
      start = found + 1;
    }
  }

  return indices;
}

export interface SelectHiddenOptions {
  count?: number;
  letterErrors?: Readonly<Record<string, number>>;
  seed: SeedInput;
  keepOneVisible?: boolean;
}

interface CandidateSlot {
  index: number;
  char: string;
  errorCount: number;
  inPhonics: boolean;
  isVowel: boolean;
  tieBreaker: number;
  tier: HidingPriorityTier;
}

/**
 * Selects which character indices of a word to hide using docs/07 §3.3 priority:
 * (1) letterErrors high count -> (2) phonicsFocus -> (3) vowels -> (4) seeded random.
 * Never hides spaces, hyphens, apostrophes, or other non-letter punctuation.
 */
export function selectHiddenIndices(
  word: Pick<Word, 'id' | 'word' | 'phonicsFocus'>,
  options: SelectHiddenOptions,
): HiddenWordMask {
  const chars = [...word.word];
  const hideableIndices: number[] = [];
  for (let i = 0; i < chars.length; i += 1) {
    if (isAsciiLetter(chars[i])) {
      hideableIndices.push(i);
    }
  }

  const requestedCount = Math.max(0, Math.trunc(options.count ?? 1));
  const keepOneVisible = options.keepOneVisible ?? true;
  const maxAllowed =
    keepOneVisible && hideableIndices.length >= 2
      ? hideableIndices.length - 1
      : hideableIndices.length;
  const effectiveCount = Math.min(requestedCount, maxAllowed);

  const errorCounts = parseLetterErrorCounts(options.letterErrors);
  const phonicsIndices = findPhonicsFocusIndices(word.word, word.phonicsFocus);
  const rng = createRng(options.seed);

  const candidates: CandidateSlot[] = hideableIndices.map((index) => {
    const char = chars[index];
    const lower = char.toLowerCase();
    const errorCount = errorCounts[lower] ?? 0;
    const inPhonics = phonicsIndices.has(index);
    const isVowel = VOWELS.has(lower);
    const tier: HidingPriorityTier =
      errorCount > 0 ? 'error' : inPhonics ? 'phonics' : isVowel ? 'vowel' : 'random';

    return {
      index,
      char,
      errorCount,
      inPhonics,
      isVowel,
      tieBreaker: rng.nextFloat(),
      tier,
    };
  });

  candidates.sort((a, b) => {
    if (a.errorCount !== b.errorCount) {
      return b.errorCount - a.errorCount;
    }
    if (a.inPhonics !== b.inPhonics) {
      return Number(b.inPhonics) - Number(a.inPhonics);
    }
    if (a.isVowel !== b.isVowel) {
      return Number(b.isVowel) - Number(a.isVowel);
    }
    return a.tieBreaker - b.tieBreaker;
  });

  const chosen = candidates.slice(0, effectiveCount).sort((a, b) => a.index - b.index);
  const hiddenSet = new Set(chosen.map((c) => c.index));

  const slots: WordSlot[] = chars.map((char, index) => ({
    index,
    char,
    isHidden: hiddenSet.has(index),
    isFixedPunctuation: !isAsciiLetter(char),
  }));

  const maskedDisplay = slots.map((s) => (s.isHidden ? '_' : s.char)).join('');
  const missingLetters = chosen.map((c) => c.char);
  const reasons: HiddenSlotReason[] = chosen.map((c) => ({
    index: c.index,
    char: c.char,
    tier: c.tier,
  }));

  return {
    wordId: word.id,
    originalWord: word.word,
    chars,
    hiddenIndices: chosen.map((c) => c.index),
    slots,
    maskedDisplay,
    missingLetters,
    reasons,
  };
}

/**
 * Picks distractor letters for letter tiles / mini virtual keyboards.
 * Prioritizes confusable letters (b/d, p/q, m/n, e/a, i/e, ...) then common letters.
 */
export function pickLetterDistractors(
  targetLetters: readonly string[],
  count: number,
  seed: SeedInput,
): string[] {
  if (count <= 0) {
    return [];
  }

  const rng = createRng(seed);
  const excluded = new Set(
    targetLetters.map((ch) => ch.toLowerCase()).filter((ch) => isAsciiLetter(ch)),
  );

  const prioritizedConfusables: string[] = [];
  for (const target of targetLetters) {
    const lower = target.toLowerCase();
    const pairs = CONFUSABLE_LETTERS[lower] ?? [];
    for (const candidate of pairs) {
      if (!excluded.has(candidate) && !prioritizedConfusables.includes(candidate)) {
        prioritizedConfusables.push(candidate);
      }
    }
  }

  const remainingCommon = rng
    .shuffle(COMMON_LETTERS)
    .filter((ch) => !excluded.has(ch) && !prioritizedConfusables.includes(ch));

  const picked = [...prioritizedConfusables, ...remainingCommon].slice(0, count);

  const shouldUppercase =
    targetLetters.length > 0 &&
    targetLetters.every((ch) => isAsciiLetter(ch) && ch === ch.toUpperCase());

  return shouldUppercase ? picked.map((ch) => ch.toUpperCase()) : picked;
}

/**
 * Builds character slots for a full-word exercise (L4 scramble or L7 typing),
 * keeping spaces/hyphens/apostrophes fixed and marking all ASCII letters as blank slots.
 */
export function buildFullWordSlots(wordText: string): {
  slots: WordSlot[];
  expectedLetters: string[];
} {
  const chars = [...wordText];
  const expectedLetters: string[] = [];
  const slots: WordSlot[] = chars.map((char, index) => {
    const isLetter = isAsciiLetter(char);
    if (isLetter) {
      expectedLetters.push(char);
    }
    return {
      index,
      char,
      isHidden: isLetter,
      isFixedPunctuation: !isLetter,
    };
  });
  return { slots, expectedLetters };
}
