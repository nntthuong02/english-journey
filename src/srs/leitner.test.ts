import { describe, expect, it } from 'vitest';
import type { WordProgressRecord } from '../db/types';
import {
  LEITNER_INTERVAL_DAYS,
  addDays,
  applyLeitnerReview,
  computeNextBoxAndDue,
  getIntervalDays,
  getPracticeLevelsForBox,
  introduceFromFlashcard,
  isRecallLevel,
  selectDueReviews,
  toIsoDate,
} from './index';

describe('Leitner SRS (docs/07 §3.1-3.2)', () => {
  it('defines exact box intervals 1->1, 2->3, 3->7, 4->14, 5->30', () => {
    expect(LEITNER_INTERVAL_DAYS).toEqual({
      1: 1,
      2: 3,
      3: 7,
      4: 14,
      5: 30,
    });
    expect(getIntervalDays(1)).toBe(1);
    expect(getIntervalDays(2)).toBe(3);
    expect(getIntervalDays(3)).toBe(7);
    expect(getIntervalDays(4)).toBe(14);
    expect(getIntervalDays(5)).toBe(30);
  });

  it('performs pure UTC calendar date math without DST drift', () => {
    expect(toIsoDate('2026-12-05')).toBe('2026-12-05');
    expect(toIsoDate(new Date('2026-12-05T23:50:00.000Z'))).toBe('2026-12-05');
    expect(addDays('2026-12-05', 1)).toBe('2026-12-06');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29'); // leap year
    expect(addDays('2026-12-05', 30)).toBe('2027-01-04');

    expect(() => toIsoDate('12/05/2026')).toThrow();
    expect(() => toIsoDate('2026-02-30')).toThrow();
    expect(() => toIsoDate(new Date('invalid'))).toThrow();
  });

  it('maps Leitner boxes to allowed L1-L7 levels per docs/07 §3.2', () => {
    expect(getPracticeLevelsForBox(undefined)).toEqual(['L1', 'L2', 'L5']);
    expect(getPracticeLevelsForBox(0)).toEqual(['L1', 'L2', 'L5']);
    expect(getPracticeLevelsForBox(1)).toEqual(['L1', 'L2', 'L5']);
    expect(getPracticeLevelsForBox(2)).toEqual(['L2', 'L3', 'L6']);
    expect(getPracticeLevelsForBox(3)).toEqual(['L3', 'L4']);
    expect(getPracticeLevelsForBox(4)).toEqual(['L4', 'L7']);
    expect(getPracticeLevelsForBox(5)).toEqual(['L4', 'L7']);
  });

  it('places new flashcard words into box 1 (due +1 day) and increments seen if existing', () => {
    const first = introduceFromFlashcard(undefined, 'p1', 'apple', '2026-12-05');
    expect(first).toEqual({
      profileId: 'p1',
      wordId: 'apple',
      box: 1,
      due: '2026-12-06',
      seen: 1,
      correct: 0,
      wrong: 0,
      lastLevel: 'L1',
      letterErrors: {},
    });

    const revisited = introduceFromFlashcard(
      { ...first, box: 3, due: '2026-12-12' },
      'p1',
      'apple',
      '2026-12-06',
    );
    expect(revisited.box).toBe(3);
    expect(revisited.due).toBe('2026-12-12');
    expect(revisited.seen).toBe(2);
  });

  it('keeps L1 as recognition-only (never advances box) and promotes L2+ up to box 5', () => {
    expect(isRecallLevel('L1')).toBe(false);
    expect(isRecallLevel('L2')).toBe(true);
    expect(isRecallLevel('L7')).toBe(true);

    // L1 never promotes
    expect(computeNextBoxAndDue(undefined, 'L1', true, '2026-12-05')).toEqual({
      box: 1,
      due: '2026-12-06',
    });
    expect(computeNextBoxAndDue(2, 'L1', true, '2026-12-05')).toEqual({
      box: 2,
      due: '2026-12-08',
    });

    // L2-L7 promote +1 box up to max 5
    expect(computeNextBoxAndDue(1, 'L2', true, '2026-12-05')).toEqual({
      box: 2,
      due: '2026-12-08',
    });
    expect(computeNextBoxAndDue(2, 'L3', true, '2026-12-05')).toEqual({
      box: 3,
      due: '2026-12-12',
    });
    expect(computeNextBoxAndDue(3, 'L4', true, '2026-12-05')).toEqual({
      box: 4,
      due: '2026-12-19',
    });
    expect(computeNextBoxAndDue(4, 'L7', true, '2026-12-05')).toEqual({
      box: 5,
      due: '2027-01-04',
    });
    expect(computeNextBoxAndDue(5, 'L7', true, '2026-12-05')).toEqual({
      box: 5,
      due: '2027-01-04',
    });

    // Wrong answer resets to box 1 (+1 day)
    expect(computeNextBoxAndDue(4, 'L4', false, '2026-12-05')).toEqual({
      box: 1,
      due: '2026-12-06',
    });
  });

  it('transitions WordProgressRecord immutably and records letterErrors', () => {
    const base: WordProgressRecord = {
      profileId: 'p1',
      wordId: 'ball',
      box: 2,
      due: '2026-12-05',
      seen: 3,
      correct: 2,
      wrong: 1,
      lastLevel: 'L2',
      letterErrors: { 'b>d': 1 },
    };

    const l1Review = applyLeitnerReview(base, {
      profileId: 'p1',
      wordId: 'ball',
      level: 'L1',
      correct: true,
      today: '2026-12-05',
    });
    expect(l1Review.box).toBe(2);
    expect(l1Review.due).toBe('2026-12-05');
    expect(l1Review.seen).toBe(4);
    expect(base.seen).toBe(3); // unchanged input

    const wrongL3 = applyLeitnerReview(base, {
      profileId: 'p1',
      wordId: 'ball',
      level: 'L3',
      correct: false,
      today: '2026-12-05',
      letterErrorKeys: ['b>d', '  ', 'a>e'],
    });
    expect(wrongL3.box).toBe(1);
    expect(wrongL3.due).toBe('2026-12-06');
    expect(wrongL3.wrong).toBe(2);
    expect(wrongL3.letterErrors).toEqual({ 'b>d': 2, 'a>e': 1 });

    const newL2Correct = applyLeitnerReview(undefined, {
      profileId: 'p1',
      wordId: 'cat',
      level: 'L2',
      correct: true,
      today: '2026-12-05',
    });
    expect(newL2Correct.box).toBe(2);
    expect(newL2Correct.due).toBe('2026-12-08');
  });

  it('selects due words (due <= today), lowest box first, capped at 10', () => {
    const makeRecord = (
      wordId: string,
      box: 1 | 2 | 3 | 4 | 5,
      due: string,
      wrong = 0,
    ): WordProgressRecord => ({
      profileId: 'p1',
      wordId,
      box,
      due,
      seen: 1,
      correct: 1,
      wrong,
      lastLevel: 'L2',
      letterErrors: {},
    });

    const records: WordProgressRecord[] = [
      makeRecord('future_box1', 1, '2026-12-06'),
      makeRecord('box3_early', 3, '2026-12-03'),
      makeRecord('box1_late', 1, '2026-12-05', 0),
      makeRecord('box1_early', 1, '2026-12-02', 1),
      makeRecord('box2_wrong2', 2, '2026-12-05', 2),
      makeRecord('box2_wrong0', 2, '2026-12-05', 0),
      makeRecord('box4_a', 4, '2026-12-01'),
      makeRecord('box4_b', 4, '2026-12-02'),
      makeRecord('box5_a', 5, '2026-12-04'),
      makeRecord('box5_b', 5, '2026-12-05'),
      makeRecord('box3_b', 3, '2026-12-04'),
      makeRecord('box3_c', 3, '2026-12-05'),
    ];

    const due = selectDueReviews(records, '2026-12-05');
    expect(due).toHaveLength(10);
    expect(due.map((r) => r.wordId)).toEqual([
      'box1_early',
      'box1_late',
      'box2_wrong2',
      'box2_wrong0',
      'box3_early',
      'box3_b',
      'box3_c',
      'box4_a',
      'box4_b',
      'box5_a',
    ]);
    expect(selectDueReviews(records, '2026-12-05', 0)).toEqual([]);
  });
});
