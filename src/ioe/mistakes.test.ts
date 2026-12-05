import { describe, expect, it } from 'vitest';
import { loadWords } from '../content/loaders';
import type { IoeQuestion } from '../content/types';
import {
  applyMistakeReview,
  MISTAKE_REVIEW_DAYS,
  recordMistakeWrong,
  regenerateMistakeQuestion,
  selectDueMistakes,
} from './mistakes';
import { isStaticIoeQuestion } from './types';

describe('IOE mistake notebook (1 and 3 days)', () => {
  it('follows 1-day then 3-day schedule and resolves after passing both checks', () => {
    expect(MISTAKE_REVIEW_DAYS).toEqual([1, 3]);

    // Day 0: wrong answer -> scheduled for +1 day
    const initial = recordMistakeWrong(undefined, 'p1', 'ioe:Q1:cat', '2026-12-05');
    expect(initial.stage).toBe(1);
    expect(initial.record.firstWrongAt).toBe('2026-12-05');
    expect(initial.record.nextAsk).toBe('2026-12-06');
    expect(initial.record.count).toBe(1);

    // Day 1 (2026-12-06): answered right -> moves to +3 days check (2026-12-09)
    const afterDay1 = applyMistakeReview(initial, true, '2026-12-06');
    expect(afterDay1.resolved).toBe(false);
    expect(afterDay1.stage).toBe(2);
    expect(afterDay1.record?.nextAsk).toBe('2026-12-09');

    // Day 4 (2026-12-09): answered right -> resolved (removed from notebook)
    const afterDay3 = applyMistakeReview(afterDay1.record!, true, '2026-12-09');
    expect(afterDay3.resolved).toBe(true);
    expect(afterDay3.record).toBeNull();
  });

  it('resets back to 1-day review when answered wrong during 3-day check', () => {
    const initial = recordMistakeWrong(undefined, 'p1', 'ioe:Q3:pen', '2026-12-01');
    const stage2 = applyMistakeReview(initial, true, '2026-12-02');
    expect(stage2.stage).toBe(2);
    expect(stage2.record?.nextAsk).toBe('2026-12-05');

    // Fails on day 4 (2026-12-05) -> resets back to stage 1 (+1 day) and increments count
    const failedAgain = applyMistakeReview(
      { record: stage2.record!, stage: stage2.stage },
      false,
      '2026-12-05',
    );
    expect(failedAgain.resolved).toBe(false);
    expect(failedAgain.stage).toBe(1);
    expect(failedAgain.record?.count).toBe(2);
    expect(failedAgain.record?.nextAsk).toBe('2026-12-06');

    // Pass explicit stage 1 state on 2026-12-06 -> goes to 3-day check instead of prematurely resolving
    const passRetry1 = applyMistakeReview(
      { record: failedAgain.record!, stage: failedAgain.stage },
      true,
      '2026-12-06',
    );
    expect(passRetry1.resolved).toBe(false);
    expect(passRetry1.stage).toBe(2);
    expect(passRetry1.record?.nextAsk).toBe('2026-12-09');
  });

  it('selects and sorts due mistakes by earliest nextAsk then highest count', () => {
    const records = [
      {
        profileId: 'p1',
        questionKey: 'ioe:Q1:dog',
        firstWrongAt: '2026-12-01',
        nextAsk: '2026-12-05',
        count: 1,
      },
      {
        profileId: 'p1',
        questionKey: 'ioe:Q1:cat',
        firstWrongAt: '2026-12-01',
        nextAsk: '2026-12-04',
        count: 2,
      },
      {
        profileId: 'p1',
        questionKey: 'ioe:Q2:pen',
        firstWrongAt: '2026-12-02',
        nextAsk: '2026-12-05',
        count: 3,
      },
      {
        profileId: 'p1',
        questionKey: 'ioe:Q4:book',
        firstWrongAt: '2026-12-04',
        nextAsk: '2026-12-08',
        count: 1,
      },
    ];

    const due = selectDueMistakes(records, '2026-12-05T15:00:00.000Z');
    expect(due.map((d) => d.questionKey)).toEqual(['ioe:Q1:cat', 'ioe:Q2:pen', 'ioe:Q1:dog']);
  });

  it('regenerates due mistake questions with refreshed distractors and option order', () => {
    const words = loadWords();

    const m1 = { questionKey: 'ioe:Q1:apple', count: 1, nextAsk: '2026-12-06' };
    const m2 = { questionKey: 'ioe:Q1:apple', count: 2, nextAsk: '2026-12-09' };

    const qRetry1 = regenerateMistakeQuestion(m1, words, 'base-seed');
    const qRetry2 = regenerateMistakeQuestion(m2, words, 'base-seed');

    expect(qRetry1?.type).toBe('Q1');
    expect(qRetry2?.type).toBe('Q1');
    if (
      qRetry1 &&
      !isStaticIoeQuestion(qRetry1) &&
      qRetry1.type === 'Q1' &&
      qRetry2 &&
      !isStaticIoeQuestion(qRetry2) &&
      qRetry2.type === 'Q1'
    ) {
      expect(qRetry1.options[qRetry1.answerIndex].wordId).toBe('apple');
      expect(qRetry2.options[qRetry2.answerIndex].wordId).toBe('apple');
      const sig1 = qRetry1.options.map((o) => o.wordId).join(',');
      const sig2 = qRetry2.options.map((o) => o.wordId).join(',');
      expect(sig1).not.toBe(sig2);
    }

    const q8Retry = regenerateMistakeQuestion(
      { questionKey: 'ioe:Q8:apple+banana+cat+dog', count: 1, nextAsk: '2026-12-06' },
      words,
      'q8-seed',
    );
    expect(q8Retry?.type).toBe('Q8');

    const staticQ: IoeQuestion = {
      id: 'q6_retry',
      type: 'Q6',
      topic: 't13',
      level: 1,
      skill: 'grammar:a_an',
      stem: 'I have ___ apple.',
      image: null,
      audio: null,
      options: ['a', 'an', 'the', 'two'],
      answer: 1,
      explainVi: 'Dùng an.',
    };
    const staticRetry = regenerateMistakeQuestion(
      { questionKey: 'ioe:static:q6_retry', count: 1, nextAsk: '2026-12-06' },
      words,
      'static-seed',
      { staticQuestions: [staticQ] },
    );
    expect(staticRetry).toBeDefined();
    if (staticRetry && isStaticIoeQuestion(staticRetry)) {
      expect(staticRetry.options[staticRetry.answer]).toBe('an');
    }
  });
});
