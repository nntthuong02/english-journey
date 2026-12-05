import type { Word } from '../../content/types';
import {
  buildFullWordSlots,
  pickLetterDistractors,
  selectHiddenIndices,
} from '../../practice/hiding';
import { createRng, deriveSeed, type SeedInput } from '../../practice/random';
import type {
  IoePictureOption,
  IoeQ1Question,
  IoeQ2Question,
  IoeQ3Question,
  IoeQ4Question,
} from '../types';
import {
  buildIoeLetterTiles,
  buildIoeQuestionKey,
  hashSuffix,
  pickPictureDistractors,
} from './helpers';

export interface GenerateQ1Options {
  optionCount?: number;
}

/**
 * Q1: Nghe -> chọn tranh (Listen and pick the matching picture).
 */
export function generateQ1(
  target: Word,
  pool: readonly Word[],
  seed: SeedInput,
  options: GenerateQ1Options = {},
): IoeQ1Question {
  const subSeed = deriveSeed(seed, 'Q1', target.id);
  const rng = createRng(subSeed);
  const maxOptions = Math.max(2, Math.trunc(options.optionCount ?? 4));
  const distractors = pickPictureDistractors(
    target,
    pool,
    maxOptions - 1,
    deriveSeed(subSeed, 'd'),
  );

  const rawOptions = rng.shuffle([target, ...distractors]);
  const pictureOptions: IoePictureOption[] = rawOptions.map((w) => ({
    wordId: w.id,
    word: w.word,
    vi: w.vi,
    image: w.image,
  }));
  const answerIndex = rawOptions.findIndex((w) => w.id === target.id);

  return {
    id: `Q1_${target.id}_${hashSuffix(seed)}`,
    questionKey: buildIoeQuestionKey('Q1', [target.id]),
    type: 'Q1',
    topic: target.topic,
    level: target.level,
    skill: 'listening:vocab',
    stem: 'Listen and choose the correct picture.',
    stemVi: 'Nghe và chọn bức tranh đúng.',
    explainVi: `"${target.word}" có nghĩa là "${target.vi}".`,
    wordId: target.id,
    wordIds: [target.id],
    word: target.word,
    vi: target.vi,
    audio: target.audio,
    options: pictureOptions,
    answerIndex,
  };
}

export interface GenerateQ2Options {
  mode?: 'missing_letters' | 'full_word';
  letterErrors?: Readonly<Record<string, number>>;
  distractorCount?: number;
  keyboardSize?: number;
}

/**
 * Q2: Nghe -> điền chữ / cả từ (Listen and fill missing letters or type the whole word).
 * Defaults to missing 1-2 letters at levels 1-2 and full word at level 3.
 */
export function generateQ2(
  target: Word,
  seed: SeedInput,
  options: GenerateQ2Options = {},
): IoeQ2Question {
  const subSeed = deriveSeed(seed, 'Q2', target.id);
  const mode = options.mode ?? (target.level >= 3 ? 'full_word' : 'missing_letters');

  if (mode === 'full_word') {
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

    const keyboardSize = Math.max(6, Math.trunc(options.keyboardSize ?? 10));
    const extraNeeded = Math.max(2, keyboardSize - requiredKeys.length);
    const distractors = pickLetterDistractors(
      requiredKeys,
      extraNeeded,
      deriveSeed(subSeed, 'keys'),
    );
    const choices = buildIoeLetterTiles(
      target.id,
      'Q2',
      [...requiredKeys, ...distractors],
      deriveSeed(subSeed, 'tiles'),
    );

    return {
      id: `Q2_${target.id}_${hashSuffix(seed)}`,
      questionKey: buildIoeQuestionKey('Q2', [target.id]),
      type: 'Q2',
      topic: target.topic,
      level: target.level,
      skill: 'listening:spelling',
      stem: 'Listen and write the whole word.',
      stemVi: 'Nghe và viết lại cả từ.',
      explainVi: `Từ cần viết là "${target.word}" (${target.vi}).`,
      wordId: target.id,
      wordIds: [target.id],
      word: target.word,
      vi: target.vi,
      audio: target.audio,
      image: target.image,
      mode: 'full_word',
      slots,
      maskedDisplay: slots.map((s) => (s.isHidden ? '_' : s.char)).join(''),
      choices,
      expectedLetters,
    };
  }

  const hideCount = target.level >= 2 ? 2 : 1;
  const mask = selectHiddenIndices(target, {
    count: hideCount,
    letterErrors: options.letterErrors,
    seed: subSeed,
  });
  const distractorCount = Math.max(
    1,
    Math.trunc(options.distractorCount ?? (hideCount > 1 ? 4 : 3)),
  );
  const distractors = pickLetterDistractors(
    mask.missingLetters,
    distractorCount,
    deriveSeed(subSeed, 'distractors'),
  );
  const choices = buildIoeLetterTiles(
    target.id,
    'Q2',
    [...mask.missingLetters, ...distractors],
    deriveSeed(subSeed, 'tiles'),
  );

  return {
    id: `Q2_${target.id}_${hashSuffix(seed)}`,
    questionKey: buildIoeQuestionKey('Q2', [target.id]),
    type: 'Q2',
    topic: target.topic,
    level: target.level,
    skill: 'listening:spelling',
    stem: `Listen and fill in the missing letter(s): ${mask.maskedDisplay}`,
    stemVi: 'Nghe và điền chữ cái còn thiếu.',
    explainVi: `Đáp án đúng là "${target.word}" (${target.vi}).`,
    wordId: target.id,
    wordIds: [target.id],
    word: target.word,
    vi: target.vi,
    audio: target.audio,
    image: target.image,
    mode: 'missing_letters',
    slots: mask.slots,
    maskedDisplay: mask.maskedDisplay,
    choices,
    expectedLetters: mask.missingLetters,
  };
}

export interface GenerateQ3Options {
  hideCount?: number;
  letterErrors?: Readonly<Record<string, number>>;
  distractorCount?: number;
}

/**
 * Q3: Điền chữ cái còn thiếu (có tranh) (Look at the picture and complete the word).
 */
export function generateQ3(
  target: Word,
  seed: SeedInput,
  options: GenerateQ3Options = {},
): IoeQ3Question {
  const subSeed = deriveSeed(seed, 'Q3', target.id);
  const hideCount = Math.max(1, Math.trunc(options.hideCount ?? (target.level >= 3 ? 2 : 1)));
  const mask = selectHiddenIndices(target, {
    count: hideCount,
    letterErrors: options.letterErrors,
    seed: subSeed,
  });
  const distractorCount = Math.max(
    1,
    Math.trunc(options.distractorCount ?? (hideCount > 1 ? 4 : 3)),
  );
  const distractors = pickLetterDistractors(
    mask.missingLetters,
    distractorCount,
    deriveSeed(subSeed, 'distractors'),
  );
  const choices = buildIoeLetterTiles(
    target.id,
    'Q3',
    [...mask.missingLetters, ...distractors],
    deriveSeed(subSeed, 'tiles'),
  );

  return {
    id: `Q3_${target.id}_${hashSuffix(seed)}`,
    questionKey: buildIoeQuestionKey('Q3', [target.id]),
    type: 'Q3',
    topic: target.topic,
    level: target.level,
    skill: 'reading:spelling',
    stem: mask.maskedDisplay,
    stemVi: 'Nhìn tranh và điền chữ cái còn thiếu.',
    explainVi: `Hình là "${target.word}" (${target.vi}).`,
    wordId: target.id,
    wordIds: [target.id],
    word: target.word,
    vi: target.vi,
    audio: target.audio,
    image: target.image,
    mask,
    choices,
    expectedLetters: mask.missingLetters,
  };
}

/**
 * Q4: Sắp xếp chữ cái thành từ (Unscramble letters into a word).
 * Guarantees scrambled order differs from solution when >= 2 distinct letters exist.
 */
export function generateQ4(target: Word, seed: SeedInput): IoeQ4Question {
  const subSeed = deriveSeed(seed, 'Q4', target.id);
  const { slots, expectedLetters } = buildFullWordSlots(target.word);
  const tiles = buildIoeLetterTiles(target.id, 'Q4', expectedLetters, subSeed);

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
    id: `Q4_${target.id}_${hashSuffix(seed)}`,
    questionKey: buildIoeQuestionKey('Q4', [target.id]),
    type: 'Q4',
    topic: target.topic,
    level: target.level,
    skill: 'vocab:anagram',
    stem: tiles.map((t) => t.char).join(' / '),
    stemVi: 'Sắp xếp các chữ cái thành từ đúng.',
    explainVi: `Các chữ cái ghép thành từ "${target.word}" (${target.vi}).`,
    wordId: target.id,
    wordIds: [target.id],
    word: target.word,
    vi: target.vi,
    audio: target.audio,
    image: target.image,
    slots,
    tiles,
    expectedLetters,
  };
}
