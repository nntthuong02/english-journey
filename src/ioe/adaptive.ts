import type { IoeQuestion, Word, WordLevel } from '../content/types';
import { createRng, deriveSeed, type SeedInput } from '../practice/random';
import { generateIoeQuestion, hasUsableImage, isWordEligibleForIoeType } from './generators';
import {
  IOE_GENERATED_SKILLS,
  toStaticIoeWrapper,
  type AdaptiveAccuracyStat,
  type AdaptivePlannedItem,
  type AdaptiveRoundResult,
  type AdaptiveSlotReason,
  type AdaptiveStats,
  type IoeAttemptRecord,
  type IoeExercise,
  type IoeGeneratedQuestionType,
  type IoeSkill,
  type LevelPromotionEvaluation,
} from './types';

export const ADAPTIVE_WINDOW_SIZE = 20;
export const ADAPTIVE_ROUND_SIZE = 10;
export const ADAPTIVE_WEAK_SKILL_COUNT = 3;
export const ADAPTIVE_WEAK_SKILL_QUESTIONS = 6;
export const ADAPTIVE_CURRENT_LEVEL_QUESTIONS = 3;
export const ADAPTIVE_NEXT_LEVEL_QUESTIONS = 1;
export const ADAPTIVE_PROMOTION_WINDOW = 10;
export const ADAPTIVE_PROMOTION_THRESHOLD = 8;

const SKILL_TO_GENERATED_TYPE: Readonly<Record<IoeSkill, IoeGeneratedQuestionType>> = {
  'listening:vocab': 'Q1',
  'listening:spelling': 'Q2',
  'reading:spelling': 'Q3',
  'vocab:anagram': 'Q4',
  'vocab:odd_one_out': 'Q7',
  'reading:matching': 'Q8',
};

function accumulateAccuracy(
  attempts: readonly IoeAttemptRecord[],
  keySelector: (a: IoeAttemptRecord) => string,
): Record<string, AdaptiveAccuracyStat> {
  const buckets = new Map<string, { correct: number; total: number }>();
  for (const attempt of attempts) {
    const key = keySelector(attempt);
    const entry = buckets.get(key) ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (attempt.correct) {
      entry.correct += 1;
    }
    buckets.set(key, entry);
  }

  const result: Record<string, AdaptiveAccuracyStat> = {};
  for (const [key, entry] of buckets.entries()) {
    result[key] = {
      key,
      correct: entry.correct,
      total: entry.total,
      accuracy: entry.total === 0 ? 0 : entry.correct / entry.total,
    };
  }
  return result;
}

/**
 * Ranks skills from weakest to strongest using the sliding window stats,
 * surfacing unseen available skills ahead of already-100% mastered skills.
 */
export function rankWeakestSkills(
  bySkill: Readonly<Record<string, AdaptiveAccuracyStat>>,
  availableSkills: readonly string[] = IOE_GENERATED_SKILLS,
): string[] {
  const allSkills = Array.from(new Set([...Object.keys(bySkill), ...availableSkills]));
  return allSkills.sort((a, b) => {
    const statA = bySkill[a];
    const statB = bySkill[b];

    const tierA = !statA ? 1 : statA.accuracy < 1 ? 0 : 2;
    const tierB = !statB ? 1 : statB.accuracy < 1 ? 0 : 2;
    if (tierA !== tierB) {
      return tierA - tierB;
    }

    if (statA && statB) {
      if (statA.accuracy !== statB.accuracy) {
        return statA.accuracy - statB.accuracy;
      }
      if (statA.total !== statB.total) {
        return statB.total - statA.total;
      }
    }

    return a.localeCompare(b);
  });
}

/**
 * Computes sliding-window accuracy stats by `skill` and `type` over the last 20 attempts
 * (docs/07_ARCHITECTURE.md §3.4).
 */
export function computeAdaptiveStats(
  history: readonly IoeAttemptRecord[],
  availableSkills: readonly string[] = IOE_GENERATED_SKILLS,
  windowSize: number = ADAPTIVE_WINDOW_SIZE,
): AdaptiveStats {
  const safeWindow = Math.max(1, Math.trunc(windowSize));
  const recent = history.slice(-safeWindow);
  const bySkill = accumulateAccuracy(recent, (a) => a.skill);
  const byType = accumulateAccuracy(recent, (a) => a.type);
  const weakestSkills = rankWeakestSkills(bySkill, availableSkills);

  return {
    windowSize: safeWindow,
    sampleCount: recent.length,
    bySkill,
    byType,
    weakestSkills,
  };
}

/**
 * Checks whether the learner should advance from `currentLevel` (>= 8/10 correct at that level).
 */
export function shouldPromoteLevel(
  history: readonly IoeAttemptRecord[],
  currentLevel: WordLevel,
): LevelPromotionEvaluation {
  const atLevel = history.filter((item) => item.level === currentLevel);
  const recent = atLevel.slice(-ADAPTIVE_PROMOTION_WINDOW);
  const recentAtLevelCorrect = recent.filter((item) => item.correct).length;
  const promoted =
    currentLevel < 3 &&
    recent.length >= ADAPTIVE_PROMOTION_WINDOW &&
    recentAtLevelCorrect >= ADAPTIVE_PROMOTION_THRESHOLD;
  const nextLevel = promoted ? ((currentLevel + 1) as WordLevel) : currentLevel;

  return {
    promoted,
    currentLevel,
    nextLevel,
    recentAtLevelTotal: recent.length,
    recentAtLevelCorrect,
  };
}

/**
 * Replays attempt history chronologically from `initialLevel` (default 1),
 * promoting whenever >= 8 of the last 10 attempts at the active level are correct.
 */
export function resolveAdaptiveLevel(
  history: readonly IoeAttemptRecord[],
  initialLevel: WordLevel = 1,
): WordLevel {
  let level: WordLevel = initialLevel;
  let levelBuffer: IoeAttemptRecord[] = [];

  for (const attempt of history) {
    if (attempt.level !== level) {
      continue;
    }
    levelBuffer.push(attempt);
    if (levelBuffer.length > ADAPTIVE_PROMOTION_WINDOW) {
      levelBuffer = levelBuffer.slice(-ADAPTIVE_PROMOTION_WINDOW);
    }
    if (level < 3 && levelBuffer.length === ADAPTIVE_PROMOTION_WINDOW) {
      const correctCount = levelBuffer.filter((item) => item.correct).length;
      if (correctCount >= ADAPTIVE_PROMOTION_THRESHOLD) {
        level = (level + 1) as WordLevel;
        levelBuffer = [];
      }
    }
  }

  return level;
}

export interface SelectAdaptiveRoundInput {
  words: readonly Word[];
  staticQuestions?: readonly IoeQuestion[];
  history: readonly IoeAttemptRecord[];
  currentLevel?: WordLevel;
  seed: SeedInput;
  topicTitlesVi?: Readonly<Record<string, string>>;
  letterErrorsByWordId?: Readonly<Record<string, Readonly<Record<string, number>>>>;
}

function getAvailableSkills(
  words: readonly Word[],
  staticQuestions: readonly IoeQuestion[],
): string[] {
  const skills = new Set<string>();
  for (const skill of IOE_GENERATED_SKILLS) {
    const type = SKILL_TO_GENERATED_TYPE[skill];
    if (words.some((w) => isWordEligibleForIoeType(type, w))) {
      skills.add(skill);
    }
  }
  for (const q of staticQuestions) {
    skills.add(q.skill);
  }
  return Array.from(skills);
}

function pickWordCandidate(
  pool: readonly Word[],
  type: IoeGeneratedQuestionType,
  preferredLevel: WordLevel,
  usedKeys: ReadonlySet<string>,
  seed: SeedInput,
): Word | undefined {
  const rng = createRng(seed);
  const eligible = pool.filter(
    (w) => isWordEligibleForIoeType(type, w) && !usedKeys.has(`ioe:${type}:${w.id}`),
  );
  if (eligible.length === 0) {
    return undefined;
  }

  const exactLevel = eligible.filter((w) => w.level === preferredLevel);
  if (exactLevel.length > 0) {
    return rng.pickOne(exactLevel);
  }

  const lowerOrEqual = eligible.filter((w) => w.level <= preferredLevel);
  if (lowerOrEqual.length > 0) {
    return rng.pickOne(lowerOrEqual);
  }

  return rng.pickOne(eligible);
}

function buildQuestionForSkillAndLevel(params: {
  skill: string;
  targetLevel: WordLevel;
  words: readonly Word[];
  staticQuestions: readonly IoeQuestion[];
  usedKeys: Set<string>;
  seed: SeedInput;
  topicTitlesVi?: Readonly<Record<string, string>>;
  letterErrorsByWordId?: Readonly<Record<string, Readonly<Record<string, number>>>>;
}): IoeExercise | undefined {
  const {
    skill,
    targetLevel,
    words,
    staticQuestions,
    usedKeys,
    seed,
    topicTitlesVi,
    letterErrorsByWordId,
  } = params;
  const rng = createRng(seed);

  // 1) Try matching static question when skill matches static bank
  const staticCandidates = staticQuestions.filter(
    (q) => q.skill === skill && !usedKeys.has(`ioe:static:${q.id}`),
  );
  if (staticCandidates.length > 0 && !(skill in SKILL_TO_GENERATED_TYPE)) {
    const exact = staticCandidates.filter((q) => q.level === targetLevel);
    const chosen = rng.pickOne(exact.length > 0 ? exact : staticCandidates);
    if (chosen) {
      usedKeys.add(`ioe:static:${chosen.id}`);
      return toStaticIoeWrapper(chosen, deriveSeed(seed, 'static-opts', chosen.id));
    }
  }

  // 2) Try generated question mapped to this skill
  const genType = SKILL_TO_GENERATED_TYPE[skill as IoeSkill];
  if (genType) {
    if (genType === 'Q8') {
      const imagePool = rng.shuffle(words.filter(hasUsableImage));
      if (imagePool.length >= 2) {
        const levelPreferred = imagePool.filter((w) => w.level === targetLevel);
        const ordered = [...levelPreferred, ...imagePool.filter((w) => w.level !== targetLevel)];
        // Pick a slice of 4 words whose sorted Q8 key has not been used yet
        for (let offset = 0; offset < ordered.length; offset += 1) {
          const slice = [
            ordered[offset % ordered.length],
            ordered[(offset + 1) % ordered.length],
            ordered[(offset + 2) % ordered.length],
            ordered[(offset + 3) % ordered.length],
          ];
          const uniqueSlice = Array.from(new Map(slice.map((w) => [w.id, w])).values());
          const q = generateIoeQuestion('Q8', uniqueSlice[0], {
            pool: words,
            matchTargets: uniqueSlice,
            pairCount: Math.min(4, uniqueSlice.length),
            seed: deriveSeed(seed, 'Q8', offset),
          });
          if (!usedKeys.has(q.questionKey) || offset === ordered.length - 1) {
            usedKeys.add(q.questionKey);
            return q;
          }
        }
      }
    } else {
      const target = pickWordCandidate(words, genType, targetLevel, usedKeys, seed);
      if (target) {
        const q = generateIoeQuestion(genType, target, {
          pool: words,
          seed,
          letterErrors: letterErrorsByWordId?.[target.id],
          topicTitlesVi,
        });
        usedKeys.add(q.questionKey);
        return q;
      }
    }
  }

  // 3) Fallback to any available static question of that skill
  if (staticCandidates.length > 0) {
    const exact = staticCandidates.filter((q) => q.level === targetLevel);
    const chosen = rng.pickOne(exact.length > 0 ? exact : staticCandidates);
    if (chosen) {
      usedKeys.add(`ioe:static:${chosen.id}`);
      return toStaticIoeWrapper(chosen, deriveSeed(seed, 'static-opts', chosen.id));
    }
  }

  return undefined;
}

function buildFallbackQuestion(params: {
  targetLevel: WordLevel;
  availableSkills: readonly string[];
  words: readonly Word[];
  staticQuestions: readonly IoeQuestion[];
  usedKeys: Set<string>;
  seed: SeedInput;
  topicTitlesVi?: Readonly<Record<string, string>>;
  letterErrorsByWordId?: Readonly<Record<string, Readonly<Record<string, number>>>>;
}): IoeExercise | undefined {
  const rng = createRng(params.seed);
  const shuffledSkills = rng.shuffle(params.availableSkills);
  for (const skill of shuffledSkills) {
    const q = buildQuestionForSkillAndLevel({
      ...params,
      skill,
      seed: deriveSeed(params.seed, 'fb', skill),
    });
    if (q) {
      return q;
    }
  }
  return undefined;
}

/**
 * Selects a 10-question adaptive IOE round per docs/07_ARCHITECTURE.md §3.4:
 * - 6 questions from the 3 weakest skills (sliding 20-attempt window)
 * - 3 questions at the current level
 * - 1 question at the next level
 */
export function selectAdaptiveRound(input: SelectAdaptiveRoundInput): AdaptiveRoundResult {
  const staticQuestions = input.staticQuestions ?? [];
  const availableSkills = getAvailableSkills(input.words, staticQuestions);
  const currentLevel: WordLevel = input.currentLevel ?? resolveAdaptiveLevel(input.history);
  const nextLevel: WordLevel = Math.min(3, currentLevel + 1) as WordLevel;
  const stats = computeAdaptiveStats(input.history, availableSkills, ADAPTIVE_WINDOW_SIZE);

  const weakestThree = stats.weakestSkills.slice(0, ADAPTIVE_WEAK_SKILL_COUNT);
  const weakSlotSkills: string[] = [];
  if (weakestThree.length > 0) {
    for (let i = 0; i < ADAPTIVE_WEAK_SKILL_QUESTIONS; i += 1) {
      weakSlotSkills.push(weakestThree[i % weakestThree.length]);
    }
  }

  const slotPlan: Array<{ reason: AdaptiveSlotReason; skill: string | null; level: WordLevel }> = [
    ...weakSlotSkills.map((skill) => ({
      reason: 'weak_skill' as const,
      skill,
      level: currentLevel,
    })),
  ];

  // Fill remaining slots if fewer than 6 weak-skill slots could be planned
  while (slotPlan.length < ADAPTIVE_WEAK_SKILL_QUESTIONS) {
    slotPlan.push({ reason: 'weak_skill', skill: null, level: currentLevel });
  }

  const rng = createRng(deriveSeed(input.seed, 'adaptive-plan'));
  const shuffledSkills = rng.shuffle(availableSkills);

  for (let i = 0; i < ADAPTIVE_CURRENT_LEVEL_QUESTIONS; i += 1) {
    slotPlan.push({
      reason: 'current_level',
      skill: shuffledSkills[i % Math.max(1, shuffledSkills.length)] ?? null,
      level: currentLevel,
    });
  }

  for (let i = 0; i < ADAPTIVE_NEXT_LEVEL_QUESTIONS; i += 1) {
    slotPlan.push({
      reason: 'next_level',
      skill:
        shuffledSkills[
          (ADAPTIVE_CURRENT_LEVEL_QUESTIONS + i) % Math.max(1, shuffledSkills.length)
        ] ?? null,
      level: nextLevel,
    });
  }

  const usedKeys = new Set<string>();
  const items: AdaptivePlannedItem[] = [];
  const counts: Record<AdaptiveSlotReason, number> = {
    weak_skill: 0,
    current_level: 0,
    next_level: 0,
  };

  for (let idx = 0; idx < slotPlan.length; idx += 1) {
    const slot = slotPlan[idx];
    const slotSeed = deriveSeed(input.seed, 'slot', idx, slot.reason, slot.level);
    let question =
      slot.skill !== null
        ? buildQuestionForSkillAndLevel({
            skill: slot.skill,
            targetLevel: slot.level,
            words: input.words,
            staticQuestions,
            usedKeys,
            seed: slotSeed,
            topicTitlesVi: input.topicTitlesVi,
            letterErrorsByWordId: input.letterErrorsByWordId,
          })
        : undefined;

    if (!question) {
      question = buildFallbackQuestion({
        targetLevel: slot.level,
        availableSkills,
        words: input.words,
        staticQuestions,
        usedKeys,
        seed: deriveSeed(slotSeed, 'fallback'),
        topicTitlesVi: input.topicTitlesVi,
        letterErrorsByWordId: input.letterErrorsByWordId,
      });
    }

    if (question) {
      items.push({
        question,
        reason: slot.reason,
        targetSkill: slot.skill ?? question.skill,
        targetLevel: slot.level,
      });
      counts[slot.reason] += 1;
    }
  }

  return {
    roundSize: items.length,
    currentLevel,
    nextLevel,
    stats,
    weakestSkillsUsed: weakestThree,
    counts,
    items,
  };
}
