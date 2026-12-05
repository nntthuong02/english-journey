import type { Word } from '../content/types';
import type { PracticeLevel } from '../db/types';
import {
  buildFullWordSlots,
  isAsciiLetter,
  pickLetterDistractors,
  selectHiddenIndices,
} from './hiding';
import { createRng, deriveSeed, type SeedInput } from './random';
import type {
  ExerciseCheckResult,
  L1ListenPickExercise,
  L2MissingOneExercise,
  L3MissingVowelsOrTwoExercise,
  L4ScrambleExercise,
  L5MatchWordImageExercise,
  L6MatchHalfWordImageExercise,
  L7ListenTypeExercise,
  LetterTile,
  MatchPairItem,
  PictureOption,
  PracticeExercise,
} from './types';

function hasUsableImage(word: Word): boolean {
  return word.image.kind !== 'none' && word.image.file !== null;
}

function buildLetterTiles(
  wordId: string,
  level: string,
  letters: readonly string[],
  seed: SeedInput,
): LetterTile[] {
  const rng = createRng(seed);
  const tiles: LetterTile[] = letters.map((char, idx) => ({
    id: `${wordId}_${level}_${idx}`,
    char,
  }));
  return rng.shuffle(tiles);
}

/**
 * Generates L1 (listen -> pick picture) exercise.
 */
export function generateL1(
  target: Word,
  pool: readonly Word[],
  seed: SeedInput,
  optionCount = 4,
): L1ListenPickExercise {
  const rng = createRng(deriveSeed(seed, 'L1', target.id));
  const maxOptions = Math.max(1, Math.trunc(optionCount));
  const targetHasImage = hasUsableImage(target);

  const byId = new Map<string, Word>();
  const byLowerWord = new Map<string, Word>();
  for (const w of pool) {
    byId.set(w.id, w);
    byLowerWord.set(w.word.toLowerCase(), w);
  }

  const distractors: Word[] = [];
  const seenIds = new Set<string>([target.id]);
  const targetVi = target.vi.trim().toLowerCase();
  const seenVi = new Set<string>([targetVi]);
  const enforceDistinctVi =
    pool.filter(
      (candidate) =>
        candidate.id !== target.id &&
        (!targetHasImage || hasUsableImage(candidate)) &&
        candidate.vi.trim().toLowerCase() !== targetVi,
    ).length >=
    maxOptions - 1;

  const tryAddDistractor = (candidate: Word | undefined): void => {
    if (!candidate || seenIds.has(candidate.id)) {
      return;
    }
    if (targetHasImage && !hasUsableImage(candidate)) {
      return;
    }
    const candidateVi = candidate.vi.trim().toLowerCase();
    if (enforceDistinctVi && seenVi.has(candidateVi)) {
      return;
    }
    seenIds.add(candidate.id);
    seenVi.add(candidateVi);
    distractors.push(candidate);
  };

  // 1) Explicit confusables on the word
  const shuffledConfusables = rng.shuffle(target.confusables);
  for (const ref of shuffledConfusables) {
    if (distractors.length >= maxOptions - 1) {
      break;
    }
    const resolved = byId.get(ref) ?? byLowerWord.get(ref.toLowerCase());
    tryAddDistractor(resolved);
  }

  // 2) Same-topic candidates
  const sameTopic = rng.shuffle(pool.filter((w) => w.topic === target.topic && w.id !== target.id));
  for (const candidate of sameTopic) {
    if (distractors.length >= maxOptions - 1) {
      break;
    }
    tryAddDistractor(candidate);
  }

  // 3) Global pool fallback
  const otherTopic = rng.shuffle(pool.filter((w) => w.topic !== target.topic));
  for (const candidate of otherTopic) {
    if (distractors.length >= maxOptions - 1) {
      break;
    }
    tryAddDistractor(candidate);
  }

  const rawOptions = rng.shuffle([target, ...distractors.slice(0, maxOptions - 1)]);
  const options: PictureOption[] = rawOptions.map((w) => ({
    wordId: w.id,
    word: w.word,
    vi: w.vi,
    image: w.image,
  }));
  const answerIndex = rawOptions.findIndex((w) => w.id === target.id);

  return {
    kind: 'L1',
    id: `L1_${target.id}_${hashSuffix(seed)}`,
    wordId: target.id,
    word: target.word,
    vi: target.vi,
    audio: target.audio,
    options,
    answerIndex,
  };
}

/**
 * Generates L2 (missing 1 letter) exercise using priority hiding rules.
 */
export function generateL2(
  target: Word,
  seed: SeedInput,
  letterErrors?: Readonly<Record<string, number>>,
  distractorCount = 3,
): L2MissingOneExercise {
  const subSeed = deriveSeed(seed, 'L2', target.id);
  const mask = selectHiddenIndices(target, {
    count: 1,
    letterErrors,
    seed: subSeed,
  });
  const distractors = pickLetterDistractors(
    mask.missingLetters,
    distractorCount,
    deriveSeed(subSeed, 'distractors'),
  );
  const choices = buildLetterTiles(
    target.id,
    'L2',
    [...mask.missingLetters, ...distractors],
    deriveSeed(subSeed, 'tiles'),
  );

  return {
    kind: 'L2',
    id: `L2_${target.id}_${hashSuffix(seed)}`,
    wordId: target.id,
    word: target.word,
    vi: target.vi,
    audio: target.audio,
    image: target.image,
    phonicsFocus: target.phonicsFocus,
    mask,
    choices,
    expectedLetters: mask.missingLetters,
  };
}

/**
 * Generates L3 (missing vowels or 2 letters) exercise using priority hiding rules.
 */
export function generateL3(
  target: Word,
  seed: SeedInput,
  letterErrors?: Readonly<Record<string, number>>,
  distractorCount = 4,
): L3MissingVowelsOrTwoExercise {
  const subSeed = deriveSeed(seed, 'L3', target.id);
  const mask = selectHiddenIndices(target, {
    count: 2,
    letterErrors,
    seed: subSeed,
  });
  const distractors = pickLetterDistractors(
    mask.missingLetters,
    distractorCount,
    deriveSeed(subSeed, 'distractors'),
  );
  const choices = buildLetterTiles(
    target.id,
    'L3',
    [...mask.missingLetters, ...distractors],
    deriveSeed(subSeed, 'tiles'),
  );

  return {
    kind: 'L3',
    id: `L3_${target.id}_${hashSuffix(seed)}`,
    wordId: target.id,
    word: target.word,
    vi: target.vi,
    audio: target.audio,
    image: target.image,
    phonicsFocus: target.phonicsFocus,
    mask,
    choices,
    expectedLetters: mask.missingLetters,
  };
}

/**
 * Generates L4 (letter scramble) exercise, keeping spaces/hyphens/apostrophes fixed.
 * Guarantees scrambled order differs from solution when at least 2 distinct letters exist.
 */
export function generateL4(target: Word, seed: SeedInput): L4ScrambleExercise {
  const subSeed = deriveSeed(seed, 'L4', target.id);
  const { slots, expectedLetters } = buildFullWordSlots(target.word);
  const tiles = buildLetterTiles(target.id, 'L4', expectedLetters, subSeed);

  if (expectedLetters.length >= 2) {
    const isSameOrder = tiles.every((tile, idx) => tile.char === expectedLetters[idx]);
    if (isSameOrder) {
      const swapIdx = tiles.findIndex((tile) => tile.char !== tiles[0].char);
      if (swapIdx > 0) {
        const tmp = tiles[0];
        tiles[0] = tiles[swapIdx];
        tiles[swapIdx] = tmp;
      }
    }
  }

  return {
    kind: 'L4',
    id: `L4_${target.id}_${hashSuffix(seed)}`,
    wordId: target.id,
    word: target.word,
    vi: target.vi,
    audio: target.audio,
    image: target.image,
    slots,
    tiles,
    expectedLetters,
  };
}

function buildDerangedRightItems<T extends { pairId: string }>(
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

/**
 * Generates L5 (match whole word <-> picture) exercise.
 */
export function generateL5(
  targets: readonly Word[],
  seed: SeedInput,
  pairCount = 4,
): L5MatchWordImageExercise {
  const uniqueTargets: Word[] = [];
  const seen = new Set<string>();
  for (const w of targets) {
    if (!seen.has(w.id)) {
      seen.add(w.id);
      uniqueTargets.push(w);
    }
  }

  const imageTargets = uniqueTargets.filter(hasUsableImage);
  const chosenPool = imageTargets.length > 0 ? imageTargets : uniqueTargets;
  const maxPairs = Math.max(1, Math.trunc(pairCount));
  const selected = chosenPool.slice(0, maxPairs);

  const subSeed = deriveSeed(seed, 'L5', ...selected.map((w) => w.id));
  const pairs: MatchPairItem[] = selected.map((w, idx) => ({
    pairId: `pair_${idx}_${w.id}`,
    wordId: w.id,
    word: w.word,
    vi: w.vi,
    audio: w.audio,
    image: w.image,
  }));

  const leftShuffled = createRng(deriveSeed(subSeed, 'left')).shuffle(pairs);
  const rightShuffled = buildDerangedRightItems(leftShuffled, deriveSeed(subSeed, 'right'));

  return {
    kind: 'L5',
    id: `L5_${selected.map((w) => w.id).join('_')}_${hashSuffix(seed)}`,
    wordIds: selected.map((w) => w.id),
    pairs,
    leftItems: leftShuffled.map((p) => ({
      pairId: p.pairId,
      wordId: p.wordId,
      label: p.word,
      audio: p.audio,
    })),
    rightItems: rightShuffled.map((p) => ({
      pairId: p.pairId,
      wordId: p.wordId,
      image: p.image,
      alt: p.word,
    })),
  };
}

/**
 * Builds a half-word / first-letter cue (e.g., "cat" -> "c__", "pencil" -> "pen___")
 * while keeping spaces, hyphens, and apostrophes visible.
 */
export function buildHalfWordCue(wordText: string, minReveal?: number): string {
  const chars = [...wordText];
  const letterIndices: number[] = [];
  for (let i = 0; i < chars.length; i += 1) {
    if (isAsciiLetter(chars[i])) {
      letterIndices.push(i);
    }
  }

  const totalLetters = letterIndices.length;
  if (totalLetters <= 1) {
    return chars.map((ch) => (isAsciiLetter(ch) ? '_' : ch)).join('');
  }

  const defaultReveal = totalLetters <= 3 ? 1 : Math.max(1, Math.floor(totalLetters / 2));
  const revealCount = Math.min(
    totalLetters - 1,
    Math.max(1, Math.trunc(minReveal ?? defaultReveal)),
  );
  const revealedSet = new Set(letterIndices.slice(0, revealCount));

  return chars.map((ch, idx) => (!isAsciiLetter(ch) || revealedSet.has(idx) ? ch : '_')).join('');
}

/**
 * Generates L6 (match half-word / first-letter cue <-> picture) exercise.
 */
export function generateL6(
  targets: readonly Word[],
  seed: SeedInput,
  pairCount = 4,
): L6MatchHalfWordImageExercise {
  const uniqueTargets: Word[] = [];
  const seen = new Set<string>();
  for (const w of targets) {
    if (!seen.has(w.id)) {
      seen.add(w.id);
      uniqueTargets.push(w);
    }
  }

  const imageTargets = uniqueTargets.filter(hasUsableImage);
  const chosenPool = imageTargets.length > 0 ? imageTargets : uniqueTargets;
  const maxPairs = Math.max(1, Math.trunc(pairCount));
  const selected = chosenPool.slice(0, maxPairs);

  // Disambiguate cues if two words share the exact same prefix mask.
  const cues = selected.map((w) => buildHalfWordCue(w.word));
  for (let i = 0; i < selected.length; i += 1) {
    const letterCount = [...selected[i].word].filter(isAsciiLetter).length;
    let reveal = letterCount <= 3 ? 1 : Math.max(1, Math.floor(letterCount / 2));
    while (cues.some((other, j) => j !== i && other === cues[i]) && reveal < letterCount - 1) {
      reveal += 1;
      cues[i] = buildHalfWordCue(selected[i].word, reveal);
    }
  }

  const subSeed = deriveSeed(seed, 'L6', ...selected.map((w) => w.id));
  const pairs: MatchPairItem[] = selected.map((w, idx) => ({
    pairId: `pair_${idx}_${w.id}`,
    wordId: w.id,
    word: w.word,
    vi: w.vi,
    audio: w.audio,
    image: w.image,
    cue: cues[idx],
  }));

  const leftShuffled = createRng(deriveSeed(subSeed, 'left')).shuffle(pairs);
  const rightShuffled = buildDerangedRightItems(leftShuffled, deriveSeed(subSeed, 'right'));

  return {
    kind: 'L6',
    id: `L6_${selected.map((w) => w.id).join('_')}_${hashSuffix(seed)}`,
    wordIds: selected.map((w) => w.id),
    pairs,
    leftItems: leftShuffled.map((p) => ({
      pairId: p.pairId,
      wordId: p.wordId,
      cue: p.cue ?? buildHalfWordCue(p.word),
      fullWord: p.word,
      audio: p.audio,
    })),
    rightItems: rightShuffled.map((p) => ({
      pairId: p.pairId,
      wordId: p.wordId,
      image: p.image,
      alt: p.word,
    })),
  };
}

/**
 * Generates L7 (listen -> spell whole word with reduced virtual keyboard) exercise.
 */
export function generateL7(target: Word, seed: SeedInput, keyboardSize = 10): L7ListenTypeExercise {
  const subSeed = deriveSeed(seed, 'L7', target.id);
  const { slots, expectedLetters } = buildFullWordSlots(target.word);

  const allUppercase =
    expectedLetters.length > 0 && expectedLetters.every((ch) => ch === ch.toUpperCase());

  const requiredKeys: string[] = [];
  const seenKeys = new Set<string>();
  for (const ch of expectedLetters) {
    const key = allUppercase ? ch.toUpperCase() : ch.toLowerCase();
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      requiredKeys.push(key);
    }
  }

  const extraNeeded = Math.max(2, Math.trunc(keyboardSize) - requiredKeys.length);
  const distractors = pickLetterDistractors(requiredKeys, extraNeeded, deriveSeed(subSeed, 'keys'));
  const keyboardKeys = createRng(deriveSeed(subSeed, 'shuffle')).shuffle([
    ...requiredKeys,
    ...distractors,
  ]);

  return {
    kind: 'L7',
    id: `L7_${target.id}_${hashSuffix(seed)}`,
    wordId: target.id,
    word: target.word,
    vi: target.vi,
    audio: target.audio,
    image: target.image,
    slots,
    keyboardKeys,
    expectedLetters,
  };
}

export interface GenerateExerciseContext {
  pool: readonly Word[];
  seed: SeedInput;
  letterErrors?: Readonly<Record<string, number>>;
  matchTargets?: readonly Word[];
  pairCount?: number;
}

/**
 * Unified generator for levels L1-L7.
 */
export function generateExerciseForLevel(
  level: PracticeLevel,
  target: Word,
  context: GenerateExerciseContext,
): PracticeExercise {
  switch (level) {
    case 'L1':
      return generateL1(target, context.pool, context.seed);
    case 'L2':
      return generateL2(target, context.seed, context.letterErrors);
    case 'L3':
      return generateL3(target, context.seed, context.letterErrors);
    case 'L4':
      return generateL4(target, context.seed);
    case 'L5':
      return generateL5(
        context.matchTargets ?? [target, ...context.pool],
        context.seed,
        context.pairCount ?? 4,
      );
    case 'L6':
      return generateL6(
        context.matchTargets ?? [target, ...context.pool],
        context.seed,
        context.pairCount ?? 4,
      );
    case 'L7':
      return generateL7(target, context.seed);
  }
}

export type ExerciseUserInput =
  number | string | readonly string[] | Readonly<Record<string, string>>;

function normalizeLetterInput(input: string | readonly string[]): string[] {
  if (typeof input === 'string') {
    return [...input].filter(isAsciiLetter);
  }
  return input.map((item) => item.trim()).filter((item) => item.length > 0);
}

/**
 * Evaluates a child's answer for any L1-L7 exercise and extracts letterError keys (e.g. "b>d").
 */
export function checkExerciseAnswer(
  exercise: PracticeExercise,
  input: ExerciseUserInput,
): ExerciseCheckResult {
  if (exercise.kind === 'L1') {
    const selectedIndex = typeof input === 'number' ? input : -1;
    return {
      correct: selectedIndex === exercise.answerIndex,
      expected: exercise.word,
      wrongSlotIndices: [],
      letterErrorKeys: [],
    };
  }

  if (exercise.kind === 'L5' || exercise.kind === 'L6') {
    const mapping: Readonly<Record<string, string>> =
      typeof input === 'object' && input !== null && !Array.isArray(input)
        ? (input as Readonly<Record<string, string>>)
        : {};
    const wrongSlotIndices: number[] = [];
    exercise.pairs.forEach((pair, idx) => {
      if (mapping[pair.pairId] !== pair.pairId) {
        wrongSlotIndices.push(idx);
      }
    });
    return {
      correct:
        wrongSlotIndices.length === 0 && Object.keys(mapping).length === exercise.pairs.length,
      expected: exercise.pairs.map((p) => p.word).join(', '),
      wrongSlotIndices,
      letterErrorKeys: [],
    };
  }

  const provided =
    typeof input === 'string' || Array.isArray(input) ? normalizeLetterInput(input) : [];
  const expected = exercise.expectedLetters;
  const wrongSlotIndices: number[] = [];
  const letterErrorKeys: string[] = [];

  for (let i = 0; i < expected.length; i += 1) {
    const exp = expected[i].toLowerCase();
    const got = (provided[i] ?? '').toLowerCase();
    if (exp !== got) {
      wrongSlotIndices.push(i);
      if (isAsciiLetter(exp) && isAsciiLetter(got)) {
        letterErrorKeys.push(`${exp}>${got}`);
      }
    }
  }

  const lengthMatches = provided.length === expected.length;
  return {
    correct: lengthMatches && wrongSlotIndices.length === 0,
    expected: exercise.word,
    wrongSlotIndices,
    letterErrorKeys,
  };
}

function hashSuffix(seed: SeedInput): string {
  return createRng(seed).seed.toString(36);
}
