import type { IoeQuestion, Word } from '../content/types';
import type { MistakeRecord } from '../db/types';
import { createRng, deriveSeed, type SeedInput } from '../practice/random';
import { addDays, toIsoDate } from '../srs/leitner';
import { generateIoeQuestion } from './generators';
import {
  toStaticIoeWrapper,
  type IoeExercise,
  type IoeGeneratedQuestionType,
  type MistakeReviewOutcome,
  type MistakeScheduleState,
  type MistakeStage,
} from './types';

export const MISTAKE_FIRST_INTERVAL_DAYS = 1;
export const MISTAKE_SECOND_INTERVAL_DAYS = 3;
export const MISTAKE_REVIEW_DAYS: readonly [1, 3] = [
  MISTAKE_FIRST_INTERVAL_DAYS,
  MISTAKE_SECOND_INTERVAL_DAYS,
];

const MS_PER_DAY = 86_400_000;

/**
 * Normalizes Date, YYYY-MM-DD, or full ISO timestamp (YYYY-MM-DDTHH:mm:ssZ) to YYYY-MM-DD.
 */
export function normalizeMistakeDate(input: Date | string): string {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(input)) {
    return toIsoDate(input.slice(0, 10));
  }
  return toIsoDate(input);
}

function diffDaysUtc(fromDate: string, toDate: string): number {
  const [fy, fm, fd] = normalizeMistakeDate(fromDate).split('-').map(Number);
  const [ty, tm, td] = normalizeMistakeDate(toDate).split('-').map(Number);
  const fromMs = Date.UTC(fy, fm - 1, fd);
  const toMs = Date.UTC(ty, tm - 1, td);
  return Math.round((toMs - fromMs) / MS_PER_DAY);
}

/**
 * Infers review stage from a plain MistakeRecord when explicit stage is not tracked:
 * - stage 1: waiting for 1-day check (nextAsk - firstWrongAt < 3 days)
 * - stage 2: waiting for 3-day check (nextAsk - firstWrongAt >= 3 days)
 */
export function inferMistakeStage(record: MistakeRecord): MistakeStage {
  const spanDays = diffDaysUtc(record.firstWrongAt, record.nextAsk);
  return spanDays >= MISTAKE_SECOND_INTERVAL_DAYS ? 2 : 1;
}

/**
 * Records a wrong answer into the mistake notebook, scheduling a 1-day retry.
 */
export function recordMistakeWrong(
  existing: MistakeRecord | undefined,
  profileId: string,
  questionKey: string,
  today: Date | string,
): MistakeScheduleState {
  const todayIso = normalizeMistakeDate(today);
  const record: MistakeRecord = {
    profileId: existing?.profileId ?? profileId,
    questionKey: existing?.questionKey ?? questionKey,
    firstWrongAt: existing?.firstWrongAt ?? todayIso,
    nextAsk: addDays(todayIso, MISTAKE_FIRST_INTERVAL_DAYS),
    count: (existing?.count ?? 0) + 1,
  };
  return {
    record,
    stage: 1,
  };
}

function unwrapScheduleState(input: MistakeRecord | MistakeScheduleState): MistakeScheduleState {
  if ('record' in input && 'stage' in input) {
    return input;
  }
  return {
    record: input,
    stage: inferMistakeStage(input),
  };
}

/**
 * Advances or resets a mistake notebook entry after a review attempt (1-day -> 3-day -> resolved).
 * - Wrong: resets back to 1-day review and increments `count`.
 * - Correct at stage 1 (1-day check): schedules 3-day check (`nextAsk = today + 3 days`).
 * - Correct at stage 2 (3-day check): marks resolved (`record = null`).
 */
export function applyMistakeReview(
  stateOrRecord: MistakeRecord | MistakeScheduleState,
  correct: boolean,
  today: Date | string,
): MistakeReviewOutcome {
  const { record, stage } = unwrapScheduleState(stateOrRecord);
  const todayIso = normalizeMistakeDate(today);

  if (!correct) {
    return {
      resolved: false,
      stage: 1,
      record: {
        ...record,
        nextAsk: addDays(todayIso, MISTAKE_FIRST_INTERVAL_DAYS),
        count: record.count + 1,
      },
    };
  }

  if (stage === 1) {
    return {
      resolved: false,
      stage: 2,
      record: {
        ...record,
        nextAsk: addDays(todayIso, MISTAKE_SECOND_INTERVAL_DAYS),
      },
    };
  }

  return {
    resolved: true,
    stage: 2,
    record: null,
  };
}

/**
 * Selects due mistakes (`nextAsk <= today`), ordered by earliest due date,
 * highest mistake count, then questionKey.
 */
export function selectDueMistakes(
  records: readonly MistakeRecord[],
  today: Date | string,
  maxItems?: number,
): MistakeRecord[] {
  if (maxItems !== undefined && maxItems <= 0) {
    return [];
  }
  const todayIso = normalizeMistakeDate(today);
  const sorted = records
    .filter((rec) => normalizeMistakeDate(rec.nextAsk) <= todayIso)
    .slice()
    .sort((a, b) => {
      const dateCmp = normalizeMistakeDate(a.nextAsk).localeCompare(
        normalizeMistakeDate(b.nextAsk),
      );
      if (dateCmp !== 0) {
        return dateCmp;
      }
      if (a.count !== b.count) {
        return b.count - a.count;
      }
      return a.questionKey.localeCompare(b.questionKey);
    });

  return maxItems !== undefined ? sorted.slice(0, maxItems) : sorted;
}

export interface RegenerateMistakeOptions {
  staticQuestions?: readonly IoeQuestion[];
  topicTitlesVi?: Readonly<Record<string, string>>;
}

function shuffleStaticQuestionOptions(q: IoeQuestion, seed: SeedInput): IoeQuestion {
  const indexed = q.options.map((opt, idx) => ({ opt, isAnswer: idx === q.answer }));
  const shuffled = createRng(seed).shuffle(indexed);
  const nextAnswer = shuffled.findIndex((item) => item.isAnswer);
  return {
    ...q,
    options: shuffled.map((item) => item.opt),
    answer: nextAnswer >= 0 ? nextAnswer : q.answer,
  };
}

/**
 * Regenerates a due mistake question with a retry seed so distractors/pictures
 * and answer option order are refreshed per docs/01_PRD.md F23.
 */
export function regenerateMistakeQuestion(
  mistake: Pick<MistakeRecord, 'questionKey' | 'count' | 'nextAsk'>,
  words: readonly Word[],
  seed: SeedInput,
  options: RegenerateMistakeOptions = {},
): IoeExercise | undefined {
  const retrySeed = deriveSeed(
    seed,
    'mistake-retry',
    mistake.questionKey,
    mistake.count,
    mistake.nextAsk,
  );

  const parts = mistake.questionKey.split(':');
  if (parts.length < 3 || parts[0] !== 'ioe') {
    return undefined;
  }

  const kind = parts[1];
  const ref = parts.slice(2).join(':');

  if (kind === 'static') {
    const found = options.staticQuestions?.find((q) => q.id === ref);
    if (!found) {
      return undefined;
    }
    return toStaticIoeWrapper(shuffleStaticQuestionOptions(found, retrySeed));
  }

  const wordMap = new Map<string, Word>();
  for (const w of words) {
    wordMap.set(w.id, w);
  }

  if (kind === 'Q8') {
    const ids = ref.split('+').filter((id) => id.length > 0);
    const targets = ids.map((id) => wordMap.get(id)).filter((w): w is Word => w !== undefined);
    if (targets.length === 0) {
      return undefined;
    }
    return generateIoeQuestion('Q8', targets[0], {
      pool: words,
      matchTargets: targets,
      pairCount: targets.length,
      seed: retrySeed,
    });
  }

  if (kind === 'Q1' || kind === 'Q2' || kind === 'Q3' || kind === 'Q4' || kind === 'Q7') {
    const target = wordMap.get(ref);
    if (!target) {
      return undefined;
    }
    return generateIoeQuestion(kind as IoeGeneratedQuestionType, target, {
      pool: words,
      seed: retrySeed,
      topicTitlesVi: options.topicTitlesVi,
    });
  }

  return undefined;
}
