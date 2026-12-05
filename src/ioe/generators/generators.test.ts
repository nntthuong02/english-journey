import { describe, expect, it } from 'vitest';
import { loadTopics, loadWords } from '../../content/loaders';
import type { Word } from '../../content/types';
import {
  checkIoeAnswer,
  generateIoeQuestion,
  generateQ1,
  generateQ2,
  generateQ3,
  generateQ4,
  generateQ7,
  generateQ8,
  hasUsableImage,
  isWordEligibleForIoeType,
} from './index';

function makeWord(overrides: Partial<Word> & Pick<Word, 'id' | 'word'>): Word {
  const { id, word, ...rest } = overrides;
  return {
    id,
    word,
    topic: 't05',
    pack: 'core',
    pos: 'noun',
    ipa: '/test/',
    syllables: [word],
    phonicsFocus: [word[0] ?? 'a'],
    vi: `nghĩa ${word}`,
    example: { id: `ex_${id}`, en: `This is ${word}.`, vi: `Đây là ${word}.` },
    image: { kind: 'object', hint: word, file: id },
    audio: { normal: `audio/words/${id}.mp3`, slow: `audio/words/${id}_slow.mp3` },
    confusables: [],
    level: 1,
    ...rest,
  };
}

const SAMPLE_POOL: Word[] = [
  makeWord({
    id: 'pen',
    word: 'pen',
    topic: 't05',
    phonicsFocus: ['e'],
    confusables: ['pencil', 'book'],
    level: 1,
  }),
  makeWord({ id: 'pencil', word: 'pencil', topic: 't05', phonicsFocus: ['c'], level: 1 }),
  makeWord({ id: 'book', word: 'book', topic: 't05', phonicsFocus: ['oo'], level: 1 }),
  makeWord({ id: 'ruler', word: 'ruler', topic: 't05', phonicsFocus: ['u'], level: 2 }),
  makeWord({
    id: 'pencil_case',
    word: 'pencil case',
    topic: 't05',
    phonicsFocus: ['c'],
    level: 3,
  }),
  makeWord({ id: 'cat', word: 'cat', topic: 't10', phonicsFocus: ['a'], level: 1 }),
  makeWord({ id: 'dog', word: 'dog', topic: 't10', phonicsFocus: ['o'], level: 1 }),
  makeWord({ id: 'pig', word: 'pig', topic: 't10', phonicsFocus: ['i'], level: 1 }),
  makeWord({ id: 'apple', word: 'apple', topic: 't13', phonicsFocus: ['a'], level: 1 }),
  makeWord({ id: 'banana', word: 'banana', topic: 't13', phonicsFocus: ['a'], level: 2 }),
  makeWord({ id: 'mango', word: 'mango', topic: 't13', phonicsFocus: ['a'], level: 2 }),
  makeWord({
    id: 't_shirt',
    word: 'T-shirt',
    topic: 't14',
    phonicsFocus: ['sh'],
    level: 2,
  }),
  makeWord({
    id: 'what',
    word: 'what',
    topic: 't24',
    pos: 'question',
    phonicsFocus: ['wh'],
    image: { kind: 'none', hint: 'text card', file: null },
    level: 1,
  }),
];

describe('IOE generators Q1-Q4, Q7, Q8', () => {
  it('Q1 picks 4 distinct picture options prioritizing confusables and validates answer', () => {
    const pen = SAMPLE_POOL[0];
    const q1 = generateQ1(pen, SAMPLE_POOL, 'seed-q1');

    expect(q1.type).toBe('Q1');
    expect(q1.questionKey).toBe('ioe:Q1:pen');
    expect(q1.options).toHaveLength(4);
    expect(new Set(q1.options.map((o) => o.wordId)).size).toBe(4);
    expect(q1.options[q1.answerIndex].wordId).toBe('pen');
    expect(q1.options.some((o) => o.wordId === 'pencil')).toBe(true);
    expect(q1.options.every((o) => o.image.kind !== 'none')).toBe(true);

    expect(checkIoeAnswer(q1, q1.answerIndex).correct).toBe(true);
    expect(checkIoeAnswer(q1, (q1.answerIndex + 1) % 4).correct).toBe(false);
  });

  it('Q2 scales from missing letters (level 1-2) to full word (level 3) and checks answers', () => {
    const level1 = generateQ2(SAMPLE_POOL[0], 'seed-q2-l1');
    expect(level1.mode).toBe('missing_letters');
    expect(level1.expectedLetters).toHaveLength(1);
    expect(checkIoeAnswer(level1, level1.expectedLetters).correct).toBe(true);
    expect(checkIoeAnswer(level1, ['z']).correct).toBe(false);

    const level2 = generateQ2(SAMPLE_POOL[3], 'seed-q2-l2');
    expect(level2.mode).toBe('missing_letters');
    expect(level2.expectedLetters).toHaveLength(2);

    const level3 = generateQ2(SAMPLE_POOL[4], 'seed-q2-l3');
    expect(level3.mode).toBe('full_word');
    expect(level3.slots.some((s) => s.isFixedPunctuation && s.char === ' ')).toBe(true);
    expect(checkIoeAnswer(level3, 'pencil case').correct).toBe(true);
    expect(checkIoeAnswer(level3, 'pencilcase').correct).toBe(true);
    expect(checkIoeAnswer(level3, 'pen').correct).toBe(false);
  });

  it('Q3 hides letters using priority rules and preserves image & punctuation', () => {
    const tshirt = SAMPLE_POOL.find((w) => w.id === 't_shirt')!;
    const q3 = generateQ3(tshirt, 'seed-q3', { hideCount: 2 });

    expect(q3.type).toBe('Q3');
    expect(q3.image.file).toBe('t_shirt');
    expect(q3.expectedLetters.length).toBe(2);
    expect(q3.mask.maskedDisplay).toContain('-');
    expect(q3.choices.length).toBeGreaterThanOrEqual(q3.expectedLetters.length + 3);
    expect(checkIoeAnswer(q3, q3.expectedLetters).correct).toBe(true);
  });

  it('Q4 scrambles letters into a different order and preserves fixed punctuation', () => {
    const tshirt = SAMPLE_POOL.find((w) => w.id === 't_shirt')!;
    const q4 = generateQ4(tshirt, 'seed-q4');

    expect(q4.type).toBe('Q4');
    expect(q4.tiles.map((t) => t.char).join('')).not.toBe(q4.expectedLetters.join(''));
    expect(q4.slots.some((s) => s.isFixedPunctuation && s.char === '-')).toBe(true);
    expect(checkIoeAnswer(q4, 'T-shirt').correct).toBe(true);
    expect(checkIoeAnswer(q4, 'shirt-T').correct).toBe(false);
  });

  it('Q7 builds an unambiguous odd-one-out question with 3 same-topic words + 1 outlier', () => {
    const apple = SAMPLE_POOL.find((w) => w.id === 'apple')!;
    const q7 = generateQ7(apple, SAMPLE_POOL, 'seed-q7', {
      topicTitlesVi: { t05: 'Đồ dùng học tập', t10: 'Thú cưng và vật nuôi' },
    });

    expect(q7.type).toBe('Q7');
    expect(q7.options).toHaveLength(4);
    expect(q7.options[q7.answerIndex].wordId).toBe('apple');

    const others = q7.options.filter((_, idx) => idx !== q7.answerIndex);
    expect(others.every((o) => o.topic === q7.majorityTopic)).toBe(true);
    expect(q7.majorityTopic).not.toBe(apple.topic);
    expect(checkIoeAnswer(q7, q7.answerIndex).correct).toBe(true);
    expect(checkIoeAnswer(q7, (q7.answerIndex + 1) % 4).correct).toBe(false);
  });

  it('Q8 builds deranged word-picture matching pairs and validates mapping', () => {
    const targets = SAMPLE_POOL.slice(0, 4);
    const q8 = generateQ8(targets, 'seed-q8', 4);

    expect(q8.type).toBe('Q8');
    expect(q8.pairs).toHaveLength(4);
    expect(q8.leftItems).toHaveLength(4);
    expect(q8.rightItems).toHaveLength(4);

    const samePositions = q8.leftItems.every(
      (item, idx) => item.pairId === q8.rightItems[idx].pairId,
    );
    expect(samePositions).toBe(false);

    const correctMap: Record<string, string> = {};
    for (const pair of q8.pairs) {
      correctMap[pair.pairId] = pair.pairId;
    }
    expect(checkIoeAnswer(q8, correctMap).correct).toBe(true);

    const wrongMap = { ...correctMap };
    wrongMap[q8.pairs[0].pairId] = q8.pairs[1].pairId;
    const wrongResult = checkIoeAnswer(q8, wrongMap);
    expect(wrongResult.correct).toBe(false);
    expect(wrongResult.wrongSlotIndices).toContain(0);
  });

  it('handles all 500 real words from data/words.json cleanly across eligible generators', () => {
    const words = loadWords();
    const topics = loadTopics();
    const topicTitlesVi = Object.fromEntries(topics.map((t) => [t.id, t.titleVi]));

    expect(words).toHaveLength(500);

    const q8Pool = words.filter(hasUsableImage);
    expect(q8Pool.length).toBeGreaterThan(400);

    for (let i = 0; i < words.length; i += 1) {
      const word = words[i];
      if (isWordEligibleForIoeType('Q1', word)) {
        const q1 = generateIoeQuestion('Q1', word, { pool: words, seed: i });
        expect(q1.type).toBe('Q1');
        if (q1.type === 'Q1') {
          expect(q1.options).toHaveLength(4);
          expect(checkIoeAnswer(q1, q1.answerIndex).correct).toBe(true);
        }
      }
      if (isWordEligibleForIoeType('Q2', word)) {
        const q2 = generateIoeQuestion('Q2', word, { pool: words, seed: i });
        if (q2.type === 'Q2') {
          expect(checkIoeAnswer(q2, q2.expectedLetters).correct).toBe(true);
        }
      }
      if (isWordEligibleForIoeType('Q3', word)) {
        const q3 = generateIoeQuestion('Q3', word, { pool: words, seed: i });
        if (q3.type === 'Q3') {
          expect(checkIoeAnswer(q3, q3.expectedLetters).correct).toBe(true);
        }
      }
      if (isWordEligibleForIoeType('Q4', word)) {
        const q4 = generateIoeQuestion('Q4', word, { pool: words, seed: i });
        if (q4.type === 'Q4') {
          expect(checkIoeAnswer(q4, q4.expectedLetters).correct).toBe(true);
        }
      }
      const q7 = generateIoeQuestion('Q7', word, {
        pool: words,
        seed: i,
        topicTitlesVi,
      });
      if (q7.type === 'Q7') {
        expect(q7.options).toHaveLength(4);
        expect(checkIoeAnswer(q7, q7.answerIndex).correct).toBe(true);
      }
    }

    const q8 = generateQ8(q8Pool.slice(0, 4), 'real-q8');
    expect(q8.pairs).toHaveLength(4);
  });
});
