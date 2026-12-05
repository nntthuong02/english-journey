import type { Word } from '../content/types';
import type { PracticeLevel, WordProgressRecord } from '../db/types';
import {
  DEFAULT_MAX_DUE_REVIEWS,
  getPracticeLevelsForBox,
  selectDueReviews,
  toIsoDate,
} from '../srs/leitner';
import { generateExerciseForLevel, generateL5, generateL6 } from './generators';
import { createRng, deriveSeed, hashSeed, type SeedInput } from './random';
import type {
  BuildPracticeSessionInput,
  BuiltPracticeSession,
  PracticeSessionEntry,
  SessionSummary,
} from './types';

const IMAGE_REQUIRED_LEVELS = new Set<PracticeLevel>(['L1', 'L5', 'L6']);

function wordHasUsableImage(word: Word): boolean {
  return word.image.kind !== 'none' && word.image.file !== null;
}

/**
 * Picks a practice level for a word based on its Leitner box (docs/07 §3.2),
 * filtering out image-based levels when the word has no image and varying from lastLevel.
 */
export function pickLevelForWord(
  word: Word,
  progress: WordProgressRecord | undefined,
  seed: SeedInput,
  allowedLevelsOverride?: readonly PracticeLevel[],
): PracticeLevel {
  const boxLevels = getPracticeLevelsForBox(progress?.box);
  const canUseImage = wordHasUsableImage(word);

  let candidates =
    allowedLevelsOverride && allowedLevelsOverride.length > 0
      ? boxLevels.filter((lvl) => allowedLevelsOverride.includes(lvl))
      : boxLevels.slice();

  if (candidates.length === 0 && allowedLevelsOverride && allowedLevelsOverride.length > 0) {
    candidates = allowedLevelsOverride.slice();
  }

  if (!canUseImage) {
    const nonImage = candidates.filter((lvl) => !IMAGE_REQUIRED_LEVELS.has(lvl));
    if (nonImage.length > 0) {
      candidates = nonImage;
    } else {
      const boxNonImage = boxLevels.filter((lvl) => !IMAGE_REQUIRED_LEVELS.has(lvl));
      candidates = boxNonImage.length > 0 ? boxNonImage : ['L2'];
    }
  }

  if (candidates.length > 1 && progress?.lastLevel) {
    const varied = candidates.filter((lvl) => lvl !== progress.lastLevel);
    if (varied.length > 0) {
      candidates = varied;
    }
  }

  const rng = createRng(deriveSeed(seed, 'level', word.id));
  return rng.pickOne(candidates) ?? 'L2';
}

interface PlannedWordItem {
  word: Word;
  source: 'topic' | 'review';
  level: PracticeLevel;
  progress?: WordProgressRecord;
}

function interleaveTopicAndReview(
  topicItems: readonly PlannedWordItem[],
  reviewItems: readonly PlannedWordItem[],
  seed: SeedInput,
): PlannedWordItem[] {
  const rng = createRng(deriveSeed(seed, 'mix'));
  const shuffledTopic = rng.shuffle(topicItems);
  const shuffledReview = rng.shuffle(reviewItems);

  if (shuffledReview.length === 0) {
    return shuffledTopic;
  }
  if (shuffledTopic.length === 0) {
    return shuffledReview;
  }

  const total = shuffledTopic.length + shuffledReview.length;
  const result: PlannedWordItem[] = [];
  let tIdx = 0;
  let rIdx = 0;

  for (let pos = 0; pos < total; pos += 1) {
    const targetReviewSoFar = Math.round(((pos + 1) * shuffledReview.length) / total);
    if (rIdx < targetReviewSoFar && rIdx < shuffledReview.length) {
      result.push(shuffledReview[rIdx]);
      rIdx += 1;
    } else if (tIdx < shuffledTopic.length) {
      result.push(shuffledTopic[tIdx]);
      tIdx += 1;
    } else if (rIdx < shuffledReview.length) {
      result.push(shuffledReview[rIdx]);
      rIdx += 1;
    }
  }

  return result;
}

function fillMatchCompanions(
  primaryWords: readonly Word[],
  sessionWords: readonly Word[],
  allWords: readonly Word[],
  pairCount: number,
  seed: SeedInput,
): Word[] {
  const result = primaryWords.slice();
  const used = new Set(result.map((w) => w.id));

  if (result.length >= pairCount) {
    return result.slice(0, pairCount);
  }

  const rng = createRng(deriveSeed(seed, 'companions'));
  const sameSessionCandidates = rng.shuffle(
    sessionWords.filter((w) => !used.has(w.id) && wordHasUsableImage(w)),
  );
  for (const w of sameSessionCandidates) {
    if (result.length >= pairCount) {
      break;
    }
    used.add(w.id);
    result.push(w);
  }

  if (result.length < pairCount && primaryWords.length > 0) {
    const primaryTopic = primaryWords[0].topic;
    const sameTopicCandidates = rng.shuffle(
      allWords.filter((w) => w.topic === primaryTopic && !used.has(w.id) && wordHasUsableImage(w)),
    );
    for (const w of sameTopicCandidates) {
      if (result.length >= pairCount) {
        break;
      }
      used.add(w.id);
      result.push(w);
    }
  }

  if (result.length < pairCount) {
    const globalCandidates = rng.shuffle(
      allWords.filter((w) => !used.has(w.id) && wordHasUsableImage(w)),
    );
    for (const w of globalCandidates) {
      if (result.length >= pairCount) {
        break;
      }
      used.add(w.id);
      result.push(w);
    }
  }

  return result;
}

/**
 * Builds a deterministic practice or review session:
 * - topic mode: combines topic words with up to 10 due SRS review words (lowest box first)
 * - review mode: only due SRS review words (up to 10, lowest box first)
 */
export function buildPracticeSession(input: BuildPracticeSessionInput): BuiltPracticeSession {
  const todayIso = toIsoDate(input.today);
  const baseSeed = hashSeed(input.seed);
  const maxReviewWords = Math.max(0, input.maxReviewWords ?? DEFAULT_MAX_DUE_REVIEWS);
  const matchPairCount = Math.max(2, input.matchPairCount ?? 4);

  const wordById = new Map<string, Word>();
  for (const w of input.allWords) {
    wordById.set(w.id, w);
  }

  const progressByWordId = new Map<string, WordProgressRecord>();
  for (const record of input.progressRecords) {
    progressByWordId.set(record.wordId, record);
  }

  const selectedTopicWords: Word[] = [];
  if (input.mode === 'topic') {
    const rawTopicWords =
      input.topicWords ??
      (input.topicId ? input.allWords.filter((w) => w.topic === input.topicId) : []);
    const limit =
      input.maxNewWords !== undefined
        ? Math.max(0, Math.trunc(input.maxNewWords))
        : rawTopicWords.length;
    for (const w of rawTopicWords.slice(0, limit)) {
      selectedTopicWords.push(w);
    }
  }

  const topicWordIdSet = new Set(selectedTopicWords.map((w) => w.id));
  const duePool =
    input.mode === 'topic'
      ? input.progressRecords.filter((rec) => !topicWordIdSet.has(rec.wordId))
      : input.progressRecords;
  const dueRecords = selectDueReviews(duePool, todayIso, maxReviewWords);

  const selectedReviewWords: Word[] = [];
  for (const rec of dueRecords) {
    const word = wordById.get(rec.wordId);
    if (word) {
      selectedReviewWords.push(word);
    }
  }

  const topicPlanned: PlannedWordItem[] = selectedTopicWords.map((word, idx) => {
    const progress = progressByWordId.get(word.id);
    const level = pickLevelForWord(
      word,
      progress,
      deriveSeed(baseSeed, 'topic', idx),
      input.allowedLevelsOverride,
    );
    return { word, source: 'topic', level, progress };
  });

  const reviewPlanned: PlannedWordItem[] = selectedReviewWords.map((word, idx) => {
    const progress = progressByWordId.get(word.id);
    const level = pickLevelForWord(
      word,
      progress,
      deriveSeed(baseSeed, 'review', idx),
      input.allowedLevelsOverride,
    );
    return { word, source: 'review', level, progress };
  });

  const mixed = interleaveTopicAndReview(topicPlanned, reviewPlanned, baseSeed);
  const allSessionWords = mixed.map((item) => item.word);
  const entries: PracticeSessionEntry[] = [];

  const l5Items: PlannedWordItem[] = [];
  const l6Items: PlannedWordItem[] = [];

  for (let i = 0; i < mixed.length; i += 1) {
    const item = mixed[i];
    if (item.level === 'L5') {
      l5Items.push(item);
      continue;
    }
    if (item.level === 'L6') {
      l6Items.push(item);
      continue;
    }

    const exercise = generateExerciseForLevel(item.level, item.word, {
      pool: input.allWords,
      seed: deriveSeed(baseSeed, 'entry', i, item.word.id),
      letterErrors: item.progress?.letterErrors,
    });
    entries.push({
      exercise,
      source: item.source,
      wordIds: [item.word.id],
      level: item.level,
    });
  }

  const flushMatchBucket = (bucket: readonly PlannedWordItem[], level: 'L5' | 'L6'): void => {
    for (let start = 0; start < bucket.length; start += matchPairCount) {
      const chunk = bucket.slice(start, start + matchPairCount);
      const primaryWords = chunk.map((c) => c.word);
      const roundWords = fillMatchCompanions(
        primaryWords,
        allSessionWords,
        input.allWords,
        Math.max(2, Math.min(matchPairCount, Math.max(primaryWords.length, 2))),
        deriveSeed(baseSeed, level, start),
      );

      if (roundWords.length < 2) {
        // Not enough image-bearing words anywhere in pool: fall back safely to S04 levels.
        for (let k = 0; k < chunk.length; k += 1) {
          const item = chunk[k];
          const fallbackLevel: PracticeLevel = level === 'L5' ? 'L2' : 'L3';
          const fallbackExercise = generateExerciseForLevel(fallbackLevel, item.word, {
            pool: input.allWords,
            seed: deriveSeed(baseSeed, 'match-fallback', level, start, k),
            letterErrors: item.progress?.letterErrors,
          });
          entries.push({
            exercise: fallbackExercise,
            source: item.source,
            wordIds: [item.word.id],
            level: fallbackLevel,
          });
        }
        continue;
      }

      const roundSeed = deriveSeed(baseSeed, 'match-round', level, start);
      const exercise =
        level === 'L5'
          ? generateL5(roundWords, roundSeed, roundWords.length)
          : generateL6(roundWords, roundSeed, roundWords.length);

      const source: 'topic' | 'review' = chunk.every((c) => c.source === 'review')
        ? 'review'
        : 'topic';

      entries.push({
        exercise,
        source,
        wordIds: exercise.wordIds,
        level,
      });
    }
  };

  flushMatchBucket(l5Items, 'L5');
  flushMatchBucket(l6Items, 'L6');

  return {
    mode: input.mode,
    topicId: input.topicId ?? null,
    seed: baseSeed,
    today: todayIso,
    newWordIds: selectedTopicWords.map((w) => w.id),
    reviewWordIds: selectedReviewWords.map((w) => w.id),
    entries,
    isEmpty: entries.length === 0,
  };
}

/**
 * Computes encouraging 1-3 star reward summary for a completed practice/review session.
 */
export function summarizeSession(results: readonly { correct: boolean }[]): SessionSummary {
  const totalItems = results.length;
  const correctCount = results.filter((r) => r.correct).length;
  const accuracy = totalItems === 0 ? 1 : correctCount / totalItems;
  const stars: 1 | 2 | 3 = accuracy >= 0.9 ? 3 : accuracy >= 0.6 ? 2 : 1;
  return {
    totalItems,
    correctCount,
    accuracy,
    stars,
  };
}
