import { describe, expect, it } from 'vitest';
import { loadWords } from '../content/loaders';
import type { IoeQuestion } from '../content/types';
import {
  ADAPTIVE_ROUND_SIZE,
  computeAdaptiveStats,
  resolveAdaptiveLevel,
  selectAdaptiveRound,
  shouldPromoteLevel,
} from './adaptive';
import type { IoeAttemptRecord } from './types';

function makeAttempt(
  overrides: Partial<IoeAttemptRecord> & Pick<IoeAttemptRecord, 'skill' | 'type' | 'correct'>,
): IoeAttemptRecord {
  return {
    questionKey: `ioe:${overrides.type}:test`,
    level: 1,
    ...overrides,
  };
}

describe('IOE adaptive engine (docs/07 §3.4)', () => {
  it('computes sliding-window accuracy over the last 20 attempts by skill and type', () => {
    const olderWrong: IoeAttemptRecord[] = Array.from({ length: 10 }, () =>
      makeAttempt({ skill: 'listening:vocab', type: 'Q1', correct: false }),
    );
    const recent20: IoeAttemptRecord[] = [
      ...Array.from({ length: 5 }, () =>
        makeAttempt({ skill: 'listening:vocab', type: 'Q1', correct: true }),
      ),
      ...Array.from({ length: 5 }, () =>
        makeAttempt({ skill: 'reading:spelling', type: 'Q3', correct: false }),
      ),
      ...Array.from({ length: 5 }, (_, idx) =>
        makeAttempt({ skill: 'vocab:anagram', type: 'Q4', correct: idx < 2 }),
      ),
      ...Array.from({ length: 5 }, (_, idx) =>
        makeAttempt({ skill: 'vocab:odd_one_out', type: 'Q7', correct: idx < 3 }),
      ),
    ];

    const stats = computeAdaptiveStats([...olderWrong, ...recent20]);
    expect(stats.sampleCount).toBe(20);
    // Older 10 wrong listening:vocab attempts were slid out of the 20-question window.
    expect(stats.bySkill['listening:vocab'].accuracy).toBe(1);
    expect(stats.byType['Q1'].accuracy).toBe(1);
    expect(stats.bySkill['reading:spelling'].accuracy).toBe(0);
    expect(stats.bySkill['vocab:anagram'].accuracy).toBeCloseTo(0.4);
    expect(stats.bySkill['vocab:odd_one_out'].accuracy).toBeCloseTo(0.6);

    expect(stats.weakestSkills.slice(0, 3)).toEqual([
      'reading:spelling',
      'vocab:anagram',
      'vocab:odd_one_out',
    ]);
  });

  it('promotes level only when >= 8/10 recent attempts at the active level are correct', () => {
    const sevenOfTen: IoeAttemptRecord[] = Array.from({ length: 10 }, (_, idx) =>
      makeAttempt({
        skill: 'listening:vocab',
        type: 'Q1',
        level: 1,
        correct: idx < 7,
      }),
    );
    const stayEval = shouldPromoteLevel(sevenOfTen, 1);
    expect(stayEval.promoted).toBe(false);
    expect(stayEval.nextLevel).toBe(1);
    expect(resolveAdaptiveLevel(sevenOfTen)).toBe(1);

    const eightOfTen: IoeAttemptRecord[] = Array.from({ length: 10 }, (_, idx) =>
      makeAttempt({
        skill: 'listening:vocab',
        type: 'Q1',
        level: 1,
        correct: idx < 8,
      }),
    );
    const upEval = shouldPromoteLevel(eightOfTen, 1);
    expect(upEval.promoted).toBe(true);
    expect(upEval.nextLevel).toBe(2);
    expect(resolveAdaptiveLevel(eightOfTen)).toBe(2);

    // Caps at level 3
    const level3Attempts: IoeAttemptRecord[] = Array.from({ length: 10 }, () =>
      makeAttempt({ skill: 'listening:vocab', type: 'Q1', level: 3, correct: true }),
    );
    expect(shouldPromoteLevel(level3Attempts, 3).promoted).toBe(false);
    expect(
      resolveAdaptiveLevel([
        ...eightOfTen,
        ...eightOfTen.map((a) => ({ ...a, level: 2 as const })),
        ...level3Attempts,
      ]),
    ).toBe(3);
  });

  it('selects 10 questions: 6 from 3 weakest skills, 3 at current level, 1 at next level', () => {
    const words = loadWords();
    const history: IoeAttemptRecord[] = [
      // reading:spelling -> 0/4 (0%)
      ...Array.from({ length: 4 }, () =>
        makeAttempt({ skill: 'reading:spelling', type: 'Q3', level: 1, correct: false }),
      ),
      // vocab:anagram -> 1/4 (25%)
      ...Array.from({ length: 4 }, (_, idx) =>
        makeAttempt({ skill: 'vocab:anagram', type: 'Q4', level: 1, correct: idx === 0 }),
      ),
      // listening:spelling -> 2/4 (50%)
      ...Array.from({ length: 4 }, (_, idx) =>
        makeAttempt({ skill: 'listening:spelling', type: 'Q2', level: 1, correct: idx < 2 }),
      ),
      // listening:vocab -> 4/4 (100%)
      ...Array.from({ length: 4 }, () =>
        makeAttempt({ skill: 'listening:vocab', type: 'Q1', level: 1, correct: true }),
      ),
    ];

    const round = selectAdaptiveRound({
      words,
      history,
      currentLevel: 1,
      seed: 'adaptive-round-1',
    });

    expect(round.roundSize).toBe(ADAPTIVE_ROUND_SIZE);
    expect(round.currentLevel).toBe(1);
    expect(round.nextLevel).toBe(2);
    expect(round.counts).toEqual({
      weak_skill: 6,
      current_level: 3,
      next_level: 1,
    });
    expect(round.weakestSkillsUsed).toEqual([
      'reading:spelling',
      'vocab:anagram',
      'listening:spelling',
    ]);

    const weakItems = round.items.filter((item) => item.reason === 'weak_skill');
    expect(weakItems).toHaveLength(6);
    for (const item of weakItems) {
      expect(round.weakestSkillsUsed).toContain(item.question.skill);
    }

    const nextLevelItems = round.items.filter((item) => item.reason === 'next_level');
    expect(nextLevelItems).toHaveLength(1);
    expect(nextLevelItems[0].targetLevel).toBe(2);
    expect(nextLevelItems[0].question.level).toBe(2);

    // No duplicate questionKeys inside the same round
    const keys = round.items.map((item) => item.question.questionKey);
    expect(new Set(keys).size).toBe(10);
  });

  it('works cleanly on empty history (cold start) and with optional static questions', () => {
    const words = loadWords();
    const staticQ: IoeQuestion = {
      id: 'q6_sample_1',
      type: 'Q6',
      topic: 't13',
      level: 2,
      skill: 'grammar:a_an',
      stem: 'I have ___ apple.',
      image: null,
      audio: null,
      options: ['a', 'an', 'the', 'two'],
      answer: 1,
      explainVi: 'Trước nguyên âm dùng an.',
    };

    const round = selectAdaptiveRound({
      words,
      staticQuestions: [staticQ],
      history: [makeAttempt({ skill: 'grammar:a_an', type: 'Q6', level: 1, correct: false })],
      seed: 'cold-or-static',
    });

    expect(round.roundSize).toBe(10);
    expect(round.items.some((i) => i.question.questionKey === 'ioe:static:q6_sample_1')).toBe(true);

    const emptyRound = selectAdaptiveRound({
      words,
      history: [],
      seed: 'empty-history',
    });
    expect(emptyRound.roundSize).toBe(10);
    expect(emptyRound.currentLevel).toBe(1);
  });
});
