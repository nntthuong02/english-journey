import type { Word } from '../../content/types';
import { isAsciiLetter } from '../../practice/hiding';
import { createRng, type SeedInput } from '../../practice/random';
import type { LetterTile } from '../../practice/types';
import type { IoeGeneratedQuestionType } from '../types';

/**
 * Broad semantic families used by Q7 (odd-one-out) to avoid ambiguous pairings
 * such as pets (t10) vs wild animals (t11) or food (t12) vs fruits (t13).
 */
export const SEMANTIC_TOPIC_FAMILY: Readonly<Record<string, string>> = {
  t01: 'people',
  t02: 'numbers',
  t03: 'colors',
  t04: 'shapes',
  t05: 'school_things',
  t06: 'actions',
  t07: 'body',
  t08: 'people',
  t09: 'toys',
  t10: 'animals',
  t11: 'animals',
  t12: 'food_drink',
  t13: 'food_drink',
  t14: 'clothes',
  t15: 'house',
  t16: 'qualities',
  t17: 'weather',
  t18: 'people',
  t19: 'transport',
  t20: 'places',
  t21: 'actions',
  t22: 'actions',
  t23: 'qualities',
  t24: 'grammar',
};

export function hasUsableImage(word: Word): boolean {
  return word.image.kind !== 'none' && word.image.file !== null;
}

export function countAsciiLetters(text: string): number {
  let count = 0;
  for (const ch of text) {
    if (isAsciiLetter(ch)) {
      count += 1;
    }
  }
  return count;
}

export function hasMultipleDistinctLetters(text: string): boolean {
  const unique = new Set<string>();
  for (const ch of text) {
    if (isAsciiLetter(ch)) {
      unique.add(ch.toLowerCase());
      if (unique.size >= 2) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Checks whether a word from words.json can cleanly produce a given IOE question type.
 */
export function isWordEligibleForIoeType(type: IoeGeneratedQuestionType, word: Word): boolean {
  switch (type) {
    case 'Q1':
    case 'Q8':
      return hasUsableImage(word);
    case 'Q2':
      return countAsciiLetters(word.word) >= 2;
    case 'Q3':
      return hasUsableImage(word) && countAsciiLetters(word.word) >= 2;
    case 'Q4':
      return hasMultipleDistinctLetters(word.word);
    case 'Q7':
      return true;
  }
}

export function buildIoeQuestionKey(
  type: IoeGeneratedQuestionType,
  wordIds: readonly string[],
): string {
  if (type === 'Q8') {
    const sorted = wordIds.slice().sort().join('+');
    return `ioe:Q8:${sorted}`;
  }
  return `ioe:${type}:${wordIds[0] ?? 'unknown'}`;
}

export function hashSuffix(seed: SeedInput): string {
  return createRng(seed).seed.toString(36);
}

export function buildIoeLetterTiles(
  wordId: string,
  type: string,
  letters: readonly string[],
  seed: SeedInput,
): LetterTile[] {
  const rng = createRng(seed);
  const tiles: LetterTile[] = letters.map((char, idx) => ({
    id: `${wordId}_${type}_${idx}`,
    char,
  }));
  return rng.shuffle(tiles);
}

export function buildDerangedRightItems<T extends { pairId: string }>(
  left: readonly T[],
  seed: SeedInput,
): T[] {
  const rng = createRng(seed);
  const right = rng.shuffle(left);
  if (right.length >= 2 && right.every((item, idx) => item.pairId === left[idx].pairId)) {
    const tmp = right[0];
    right[0] = right[1];
    right[1] = tmp;
  }
  return right;
}

export function pickPictureDistractors(
  target: Word,
  pool: readonly Word[],
  count: number,
  seed: SeedInput,
): Word[] {
  if (count <= 0) {
    return [];
  }

  const rng = createRng(seed);
  const targetHasImage = hasUsableImage(target);

  const byId = new Map<string, Word>();
  const byLowerWord = new Map<string, Word>();
  for (const w of pool) {
    byId.set(w.id, w);
    byLowerWord.set(w.word.toLowerCase(), w);
  }

  const distractors: Word[] = [];
  const seenIds = new Set<string>([target.id]);

  const tryAdd = (candidate: Word | undefined): void => {
    if (!candidate || seenIds.has(candidate.id) || distractors.length >= count) {
      return;
    }
    if (targetHasImage && !hasUsableImage(candidate)) {
      return;
    }
    seenIds.add(candidate.id);
    distractors.push(candidate);
  };

  for (const ref of rng.shuffle(target.confusables)) {
    if (distractors.length >= count) {
      break;
    }
    tryAdd(byId.get(ref) ?? byLowerWord.get(ref.toLowerCase()));
  }

  const sameTopic = rng.shuffle(pool.filter((w) => w.topic === target.topic && w.id !== target.id));
  for (const candidate of sameTopic) {
    if (distractors.length >= count) {
      break;
    }
    tryAdd(candidate);
  }

  const sameLevel = rng.shuffle(pool.filter((w) => w.level === target.level && w.id !== target.id));
  for (const candidate of sameLevel) {
    if (distractors.length >= count) {
      break;
    }
    tryAdd(candidate);
  }

  const remaining = rng.shuffle(pool.filter((w) => w.id !== target.id));
  for (const candidate of remaining) {
    if (distractors.length >= count) {
      break;
    }
    tryAdd(candidate);
  }

  return distractors;
}
