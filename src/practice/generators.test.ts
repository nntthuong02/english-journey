import { describe, expect, it } from 'vitest';
import { loadWords } from '../content';
import type { Word } from '../content/types';
import {
  buildHalfWordCue,
  checkExerciseAnswer,
  generateExerciseForLevel,
  generateL1,
  generateL2,
  generateL3,
  generateL4,
  generateL5,
  generateL6,
  generateL7,
} from './generators';

function makeWord(overrides: Partial<Word> & { id: string; word: string }): Word {
  return {
    topic: 't05',
    pack: 'core',
    pos: 'noun',
    ipa: '/test/',
    syllables: [overrides.word],
    phonicsFocus: ['a'],
    vi: 'test',
    example: { id: `ex_${overrides.id}`, en: `It is ${overrides.word}.`, vi: 'Ví dụ.' },
    image: { kind: 'object', hint: 'hint', file: overrides.id },
    audio: {
      normal: `audio/words/${overrides.id}.mp3`,
      slow: `audio/words/${overrides.id}_slow.mp3`,
    },
    confusables: [],
    level: 1,
    ...overrides,
  };
}

describe('Practice generators L1-L7', () => {
  const pen = makeWord({ id: 'pen', word: 'pen', phonicsFocus: ['e'], confusables: ['pencil'] });
  const pencil = makeWord({
    id: 'pencil',
    word: 'pencil',
    phonicsFocus: ['c'],
    confusables: ['pen'],
  });
  const pig = makeWord({ id: 'pig', word: 'pig', topic: 't10', phonicsFocus: ['i'] });
  const book = makeWord({ id: 'book', word: 'book', phonicsFocus: ['oo'] });
  const ruler = makeWord({ id: 'ruler', word: 'ruler', phonicsFocus: ['u'] });
  const noImg = makeWord({
    id: 'yes',
    word: 'yes',
    topic: 't01',
    image: { kind: 'none', hint: '', file: null },
    phonicsFocus: ['e'],
  });
  const pool = [pen, pencil, pig, book, ruler, noImg];

  it('L1 generates 4 picture options prioritizing confusables and excluding image-less distractors', () => {
    const exA = generateL1(pen, pool, 'seed-1');
    const exB = generateL1(pen, pool, 'seed-1');
    expect(exA).toEqual(exB);
    expect(exA.options).toHaveLength(4);
    expect(exA.options[exA.answerIndex].wordId).toBe('pen');
    expect(exA.options.some((o) => o.wordId === 'pencil')).toBe(true);
    expect(exA.options.every((o) => o.wordId !== 'yes')).toBe(true);

    expect(checkExerciseAnswer(exA, exA.answerIndex).correct).toBe(true);
    expect(checkExerciseAnswer(exA, (exA.answerIndex + 1) % 4).correct).toBe(false);
  });

  it('L2 and L3 hide letters by priority and include expected + distractor tiles', () => {
    const l2 = generateL2(pen, 42, { p: 3 });
    expect(l2.expectedLetters).toEqual(['p']);
    expect(l2.choices.some((c) => c.char === 'p')).toBe(true);
    expect(checkExerciseAnswer(l2, ['p']).correct).toBe(true);
    const wrongL2 = checkExerciseAnswer(l2, ['b']);
    expect(wrongL2.correct).toBe(false);
    expect(wrongL2.letterErrorKeys).toEqual(['p>b']);

    const l3 = generateL3(book, 42);
    expect(l3.expectedLetters).toEqual(['o', 'o']);
    expect(checkExerciseAnswer(l3, ['o', 'o']).correct).toBe(true);
  });

  it('L4 scrambles letters into non-identical order and preserves fixed punctuation', () => {
    const l4 = generateL4(pen, 7);
    expect(l4.tiles.map((t) => t.char).join('')).not.toBe('pen');
    expect(checkExerciseAnswer(l4, ['p', 'e', 'n']).correct).toBe(true);
    expect(checkExerciseAnswer(l4, 'pen').correct).toBe(true);

    const hyphen = makeWord({ id: 't_shirt', word: 'T-shirt', phonicsFocus: ['sh'] });
    const l4Hyphen = generateL4(hyphen, 7);
    expect(l4Hyphen.slots[1].char).toBe('-');
    expect(l4Hyphen.slots[1].isFixedPunctuation).toBe(true);
    expect(checkExerciseAnswer(l4Hyphen, 'T-shirt').correct).toBe(true);
  });

  it('L5 and L6 build matching rounds with disambiguated cues for L6', () => {
    const l5 = generateL5([pen, pencil, book, ruler], 99);
    expect(l5.pairs).toHaveLength(4);
    expect(l5.leftItems.map((l) => l.pairId)).not.toEqual(l5.rightItems.map((r) => r.pairId));

    const validMap = Object.fromEntries(l5.pairs.map((p) => [p.pairId, p.pairId]));
    expect(checkExerciseAnswer(l5, validMap).correct).toBe(true);
    expect(checkExerciseAnswer(l5, {}).correct).toBe(false);

    // pen & pig both start with p and have length 3 -> L6 disambiguates cues
    const l6 = generateL6([pen, pig, book, ruler], 99);
    const cues = l6.leftItems.map((i) => i.cue);
    expect(new Set(cues).size).toBe(cues.length);
    expect(buildHalfWordCue('pencil')).toBe('pen___');
    expect(buildHalfWordCue('I')).toBe('_');
  });

  it('L7 creates a reduced virtual keyboard with all needed letters + distractors', () => {
    const l7 = generateL7(pencil, 55, 10);
    expect(l7.keyboardKeys.length).toBeGreaterThanOrEqual(8);
    for (const ch of ['p', 'e', 'n', 'c', 'i', 'l']) {
      expect(l7.keyboardKeys).toContain(ch);
    }
    expect(checkExerciseAnswer(l7, 'pencil').correct).toBe(true);
    const wrongL7 = checkExerciseAnswer(l7, 'penxil');
    expect(wrongL7.correct).toBe(false);
    expect(wrongL7.wrongSlotIndices).toEqual([3]);
    expect(wrongL7.letterErrorKeys).toEqual(['c>x']);

    const tv = makeWord({ id: 'tv', word: 'TV', phonicsFocus: ['t'] });
    const l7Upper = generateL7(tv, 55, 8);
    expect(l7Upper.keyboardKeys).toContain('T');
    expect(l7Upper.keyboardKeys).toContain('V');
  });

  it('dispatches all levels L1-L7 via generateExerciseForLevel and runs safely on all 500 real words', () => {
    const realWords = loadWords();
    expect(realWords.length).toBe(500);

    const levels = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'] as const;
    for (const lvl of levels) {
      const ex = generateExerciseForLevel(lvl, realWords[0], {
        pool: realWords,
        seed: 1234,
        matchTargets: realWords.slice(0, 4),
      });
      expect(ex.kind).toBe(lvl);
    }

    for (const w of realWords) {
      for (const lvl of ['L1', 'L2', 'L3', 'L4', 'L7'] as const) {
        const ex = generateExerciseForLevel(lvl, w, { pool: realWords, seed: w.id });
        expect(ex.kind).toBe(lvl);
      }
    }
  });
});
