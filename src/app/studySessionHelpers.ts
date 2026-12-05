import type {
  ProfileRecord,
  PracticeLevel,
  SessionItemRecord,
  SessionType,
  WordProgressRecord,
} from '../db/types';
import { progressRepo, rewardsRepo, sessionsRepo } from '../db';
import { nowIso } from '../db/utils';
import { summarizeSession } from '../practice';
import { applyLeitnerReview, introduceFromFlashcard } from '../srs';

/**
 * Resolves the child's preferred English voice rate from profile settings.
 */
export function resolveProfileVoiceRate(
  profile: ProfileRecord | null | undefined,
): 'normal' | 'slow' | number {
  const rate = profile?.settings.voiceRate;
  if (rate === 'slow') return 'slow';
  if (typeof rate === 'number' && Number.isFinite(rate) && rate > 0) {
    return rate;
  }
  return 'normal';
}

/**
 * Records a flashcard introduction in Leitner box 1 (or increments seen count if existing).
 */
export async function recordWordSrsFlashcard(
  profileId: string,
  wordId: string,
  today: Date | string = new Date(),
): Promise<WordProgressRecord> {
  const existing = await progressRepo.get(profileId, wordId);
  const next = introduceFromFlashcard(existing, profileId, wordId, today);
  return progressRepo.upsert(next);
}

/**
 * Applies a Leitner SRS transition for a practice/review attempt and persists it to Dexie.
 */
export async function recordWordSrsPractice(
  profileId: string,
  wordId: string,
  level: PracticeLevel,
  correct: boolean,
  letterErrorKeys: readonly string[] = [],
  today: Date | string = new Date(),
): Promise<WordProgressRecord> {
  const existing = await progressRepo.get(profileId, wordId);
  const next = applyLeitnerReview(existing, {
    profileId,
    wordId,
    level,
    correct,
    letterErrorKeys,
    today,
  });
  return progressRepo.upsert(next);
}

export interface CompleteStudySessionInput {
  profileId: string;
  type: SessionType | string;
  topicId: string;
  startedAt: string;
  items: SessionItemRecord[];
  starsOverride?: number;
  grantSticker?: boolean;
}

export interface CompleteStudySessionResult {
  stars: number;
  isNewSticker: boolean;
}

/**
 * Persists a finished learning session and optionally unlocks the topic sticker reward.
 */
export async function completeStudySession(
  input: CompleteStudySessionInput,
): Promise<CompleteStudySessionResult> {
  const summary = summarizeSession(input.items);
  const stars = input.starsOverride ?? summary.stars;

  await sessionsRepo.create({
    profileId: input.profileId,
    type: input.type,
    topicId: input.topicId,
    startedAt: input.startedAt,
    endedAt: nowIso(),
    stars,
    items: input.items,
  });

  let isNewSticker = false;
  if (input.grantSticker && input.topicId) {
    const alreadyHad = await rewardsRepo.has(input.profileId, input.topicId);
    if (!alreadyHad) {
      await rewardsRepo.grant(input.profileId, input.topicId);
      isNewSticker = true;
    }
  }

  return { stars, isNewSticker };
}
