import type { LeitnerBox, PracticeLevel, WordProgressRecord } from '../db/types';

/**
 * Leitner box intervals in days (docs/07_ARCHITECTURE.md §3.1).
 * Box 1 -> 1 day, 2 -> 3, 3 -> 7, 4 -> 14, 5 -> 30.
 */
export const LEITNER_INTERVAL_DAYS: Readonly<Record<LeitnerBox, number>> = {
  1: 1,
  2: 3,
  3: 7,
  4: 14,
  5: 30,
};

export const MIN_LEITNER_BOX: LeitnerBox = 1;
export const MAX_LEITNER_BOX: LeitnerBox = 5;
export const DEFAULT_MAX_DUE_REVIEWS = 10;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Normalizes a Date or YYYY-MM-DD string to an ISO date string (YYYY-MM-DD) in UTC.
 */
export function toIsoDate(input: Date | string): string {
  if (typeof input === 'string') {
    if (!ISO_DATE_RE.test(input)) {
      throw new Error(`Invalid ISO date string "${input}". Expected YYYY-MM-DD.`);
    }
    const [y, m, d] = input.split('-').map(Number);
    const utc = new Date(Date.UTC(y, m - 1, d));
    if (utc.getUTCFullYear() !== y || utc.getUTCMonth() !== m - 1 || utc.getUTCDate() !== d) {
      throw new Error(`Non-existent calendar date "${input}".`);
    }
    return input;
  }

  if (Number.isNaN(input.getTime())) {
    throw new Error('Invalid Date instance.');
  }
  return input.toISOString().slice(0, 10);
}

/**
 * Adds a whole number of days to a YYYY-MM-DD date string using UTC calendar math.
 */
export function addDays(date: Date | string, days: number): string {
  const iso = toIsoDate(date);
  const [y, m, d] = iso.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + Math.trunc(days)));
  return utc.toISOString().slice(0, 10);
}

/**
 * Returns the Leitner review interval in days for a given box (1..5).
 */
export function getIntervalDays(box: LeitnerBox): number {
  return LEITNER_INTERVAL_DAYS[box];
}

/**
 * Returns true if the practice level is a recall level (L2-L7) that can advance boxes.
 * L1 is recognition-only and only marks a word as seen.
 */
export function isRecallLevel(level: PracticeLevel): boolean {
  return level !== 'L1';
}

/**
 * Returns allowed practice levels for a word's current box (docs/07_ARCHITECTURE.md §3.2).
 * - new / 1 -> L1, L2, L5
 * - 2 -> L2, L3, L6
 * - 3 -> L3, L4
 * - 4-5 -> L4, L7
 */
export function getPracticeLevelsForBox(box: LeitnerBox | 0 | undefined): PracticeLevel[] {
  if (box === undefined || box === 0 || box === 1) {
    return ['L1', 'L2', 'L5'];
  }
  if (box === 2) {
    return ['L2', 'L3', 'L6'];
  }
  if (box === 3) {
    return ['L3', 'L4'];
  }
  return ['L4', 'L7'];
}

export interface NextBoxResult {
  box: LeitnerBox;
  due: string;
}

/**
 * Computes the next Leitner box and due date from a review attempt.
 * - L1 (recognition): marks seen only; never advances box.
 * - L2-L7 (recall): correct promotes by 1 (max 5); wrong resets to box 1.
 */
export function computeNextBoxAndDue(
  currentBox: LeitnerBox | 0 | undefined,
  level: PracticeLevel,
  correct: boolean,
  today: Date | string,
): NextBoxResult {
  const todayIso = toIsoDate(today);
  const baseBox: LeitnerBox = currentBox === undefined || currentBox === 0 ? 1 : currentBox;

  if (!isRecallLevel(level)) {
    const keptBox: LeitnerBox = correct ? baseBox : 1;
    return {
      box: keptBox,
      due: addDays(todayIso, getIntervalDays(keptBox)),
    };
  }

  const nextBox: LeitnerBox = correct
    ? (Math.min(MAX_LEITNER_BOX, baseBox + 1) as LeitnerBox)
    : MIN_LEITNER_BOX;

  return {
    box: nextBox,
    due: addDays(todayIso, getIntervalDays(nextBox)),
  };
}

/**
 * Places a newly learned flashcard word into box 1 (due after 1 day) or updates seen count
 * if the word already has progress.
 */
export function introduceFromFlashcard(
  existing: WordProgressRecord | undefined,
  profileId: string,
  wordId: string,
  today: Date | string,
): WordProgressRecord {
  const todayIso = toIsoDate(today);
  if (!existing) {
    return {
      profileId,
      wordId,
      box: 1,
      due: addDays(todayIso, LEITNER_INTERVAL_DAYS[1]),
      seen: 1,
      correct: 0,
      wrong: 0,
      lastLevel: 'L1',
      letterErrors: {},
    };
  }

  return {
    ...existing,
    seen: existing.seen + 1,
    letterErrors: { ...existing.letterErrors },
  };
}

export interface ReviewOutcomeInput {
  profileId: string;
  wordId: string;
  level: PracticeLevel;
  correct: boolean;
  today: Date | string;
  letterErrorKeys?: readonly string[];
}

/**
 * Pure transition for WordProgressRecord after a practice/review attempt.
 */
export function applyLeitnerReview(
  existing: WordProgressRecord | undefined,
  outcome: ReviewOutcomeInput,
): WordProgressRecord {
  const todayIso = toIsoDate(outcome.today);
  const { box, due } = computeNextBoxAndDue(
    existing?.box,
    outcome.level,
    outcome.correct,
    todayIso,
  );

  // L1 preserves existing due date if the word already had one scheduled.
  const resolvedDue =
    !isRecallLevel(outcome.level) && existing && outcome.correct ? existing.due : due;

  const letterErrors: Record<string, number> = { ...(existing?.letterErrors ?? {}) };
  for (const rawKey of outcome.letterErrorKeys ?? []) {
    const key = rawKey.trim();
    if (key.length > 0) {
      letterErrors[key] = (letterErrors[key] ?? 0) + 1;
    }
  }

  return {
    profileId: existing?.profileId ?? outcome.profileId,
    wordId: existing?.wordId ?? outcome.wordId,
    box,
    due: resolvedDue,
    seen: (existing?.seen ?? 0) + 1,
    correct: (existing?.correct ?? 0) + (outcome.correct ? 1 : 0),
    wrong: (existing?.wrong ?? 0) + (outcome.correct ? 0 : 1),
    lastLevel: outcome.level,
    letterErrors,
  };
}

/**
 * Selects due words (due <= today), prioritized by lowest box first, then earliest due date,
 * capped at maxItems (default 10 per docs/07 §3.1).
 */
export function selectDueReviews(
  records: readonly WordProgressRecord[],
  today: Date | string,
  maxItems: number = DEFAULT_MAX_DUE_REVIEWS,
): WordProgressRecord[] {
  if (maxItems <= 0) {
    return [];
  }
  const todayIso = toIsoDate(today);

  return records
    .filter((record) => record.due <= todayIso)
    .slice()
    .sort((a, b) => {
      if (a.box !== b.box) {
        return a.box - b.box;
      }
      const dueCmp = a.due.localeCompare(b.due);
      if (dueCmp !== 0) {
        return dueCmp;
      }
      if (a.wrong !== b.wrong) {
        return b.wrong - a.wrong;
      }
      return a.wordId.localeCompare(b.wordId);
    })
    .slice(0, maxItems);
}
