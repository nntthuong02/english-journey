import { z } from 'zod';
import { IoeExamConfigSchema, IoeQuestionSchema } from '../content/schemas';
import type {
  IoeExamConfig,
  IoeExamLevelConfig,
  IoeQuestion,
  Word,
  WordLevel,
} from '../content/types';
import { createRng, deriveSeed, hashSeed, type SeedInput } from '../practice/random';
import {
  checkIoeAnswer,
  generateIoeQuestion,
  hasUsableImage,
  isWordEligibleForIoeType,
} from './generators';
import {
  IOE_GENERATED_TYPES,
  toStaticIoeWrapper,
  type BuildIoeExamInput,
  type BuiltIoeExam,
  type ExamSubmissionItem,
  type ExamWrongItem,
  type IoeAnswerInput,
  type IoeExamScoreReport,
  type IoeExercise,
  type IoeGeneratedQuestionType,
  type LoadedIoeConfig,
} from './types';

export const DEFAULT_IOE_EXAM_CONFIG: IoeExamConfig = {
  '1': {
    questionCount: 20,
    durationSec: 900,
    typeWeights: {
      Q1: 0.25,
      Q2: 0.15,
      Q3: 0.2,
      Q4: 0.15,
      Q7: 0.15,
      Q8: 0.1,
    },
  },
  '2': {
    questionCount: 25,
    durationSec: 1200,
    typeWeights: {
      Q1: 0.2,
      Q2: 0.2,
      Q3: 0.16,
      Q4: 0.16,
      Q7: 0.16,
      Q8: 0.12,
    },
  },
  '3': {
    questionCount: 30,
    durationSec: 1500,
    typeWeights: {
      Q1: 0.15,
      Q2: 0.2,
      Q3: 0.15,
      Q4: 0.2,
      Q7: 0.15,
      Q8: 0.15,
    },
  },
};

// Safe eager globs: return {} when data/ioe/ does not exist yet.
const bundledIoeFiles = import.meta.glob('../../data/ioe/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

const bundledIoeQuestionFiles = import.meta.glob('../../data/ioe/questions/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

const IoeQuestionsCollectionSchema = z.array(IoeQuestionSchema);

function cloneExamConfig(config: IoeExamConfig): IoeExamConfig {
  const cloned: IoeExamConfig = {};
  for (const [key, levelCfg] of Object.entries(config)) {
    cloned[key] = {
      questionCount: levelCfg.questionCount,
      durationSec: levelCfg.durationSec,
      typeWeights: { ...levelCfg.typeWeights },
    };
  }
  return cloned;
}

function findEntryByName(dataMap: Record<string, unknown>, fileName: string): unknown {
  if (dataMap[fileName] !== undefined) {
    return dataMap[fileName];
  }
  const suffix = `/${fileName}`;
  for (const [key, value] of Object.entries(dataMap)) {
    if (key === fileName || key.endsWith(suffix)) {
      return value;
    }
  }
  return undefined;
}

export interface IoeExamLoader {
  loadConfig: (rawOverride?: unknown) => LoadedIoeConfig;
  loadStaticQuestions: (rawOverride?: unknown) => IoeQuestion[];
}

/**
 * Creates loaders for optional `data/ioe/exam-config.json` and `data/ioe/questions/*.json`.
 * Falls back to `DEFAULT_IOE_EXAM_CONFIG` when `exam-config.json` is not present.
 */
export function createIoeExamLoader(
  ioeDataMap: Record<string, unknown> = bundledIoeFiles,
  questionDataMap: Record<string, unknown> = bundledIoeQuestionFiles,
): IoeExamLoader {
  const loadConfig = (rawOverride?: unknown): LoadedIoeConfig => {
    const raw =
      rawOverride !== undefined ? rawOverride : findEntryByName(ioeDataMap, 'exam-config.json');
    if (raw === undefined || raw === null) {
      return {
        config: cloneExamConfig(DEFAULT_IOE_EXAM_CONFIG),
        source: 'default',
      };
    }
    const parsed = IoeExamConfigSchema.parse(raw);
    return {
      config: parsed,
      source: 'file',
    };
  };

  const loadStaticQuestions = (rawOverride?: unknown): IoeQuestion[] => {
    if (rawOverride !== undefined) {
      if (rawOverride === null) {
        return [];
      }
      return Array.isArray(rawOverride)
        ? IoeQuestionsCollectionSchema.parse(rawOverride)
        : [IoeQuestionSchema.parse(rawOverride)];
    }

    const questions: IoeQuestion[] = [];
    const sortedKeys = Object.keys(questionDataMap).sort();
    for (const key of sortedKeys) {
      const raw = questionDataMap[key];
      if (raw === undefined || raw === null) {
        continue;
      }
      if (Array.isArray(raw)) {
        questions.push(...IoeQuestionsCollectionSchema.parse(raw));
      } else {
        questions.push(IoeQuestionSchema.parse(raw));
      }
    }
    return questions;
  };

  return {
    loadConfig,
    loadStaticQuestions,
  };
}

const defaultExamLoader = createIoeExamLoader();

export const { loadConfig: loadIoeExamConfig, loadStaticQuestions: loadStaticIoeQuestions } =
  defaultExamLoader;

function normalizeExamLevelKey(examLevel: string): string {
  const trimmed = examLevel.trim();
  const match = trimmed.match(/(\d+)$/);
  return match ? match[1] : trimmed;
}

function parseNumericExamLevel(examLevel: string): WordLevel {
  const normalized = normalizeExamLevelKey(examLevel);
  if (normalized === '3') {
    return 3;
  }
  if (normalized === '2') {
    return 2;
  }
  return 1;
}

export function resolveExamLevelConfig(
  config: IoeExamConfig,
  examLevel: string,
): IoeExamLevelConfig {
  if (config[examLevel]) {
    return config[examLevel];
  }
  const normalized = normalizeExamLevelKey(examLevel);
  if (config[normalized]) {
    return config[normalized];
  }
  return (
    DEFAULT_IOE_EXAM_CONFIG[normalized] ?? Object.values(config)[0] ?? DEFAULT_IOE_EXAM_CONFIG['1']
  );
}

/**
 * Allocates integer question counts per type matching `totalCount` using largest-remainder rounding.
 */
export function allocateQuestionCountsByType(
  totalCount: number,
  typeWeights: Readonly<Record<string, number>>,
): Record<string, number> {
  const targetTotal = Math.max(0, Math.trunc(totalCount));
  if (targetTotal === 0) {
    return {};
  }

  const positiveEntries = Object.entries(typeWeights).filter(
    ([, weight]) => Number.isFinite(weight) && weight > 0,
  );

  const entries: Array<[string, number]> =
    positiveEntries.length > 0 ? positiveEntries : IOE_GENERATED_TYPES.map((type) => [type, 1]);

  const weightSum = entries.reduce((sum, [, weight]) => sum + weight, 0);
  const quotas = entries.map(([type, weight]) => {
    const exact = (targetTotal * weight) / weightSum;
    const floor = Math.floor(exact);
    return {
      type,
      floor,
      remainder: exact - floor,
    };
  });

  let assigned = quotas.reduce((sum, item) => sum + item.floor, 0);
  quotas.sort((a, b) => {
    if (b.remainder !== a.remainder) {
      return b.remainder - a.remainder;
    }
    return a.type.localeCompare(b.type);
  });

  for (let i = 0; i < quotas.length && assigned < targetTotal; i += 1) {
    quotas[i].floor += 1;
    assigned += 1;
  }

  const counts: Record<string, number> = {};
  for (const item of quotas) {
    if (item.floor > 0) {
      counts[item.type] = item.floor;
    }
  }
  return counts;
}

function isGeneratedType(type: string): type is IoeGeneratedQuestionType {
  return (IOE_GENERATED_TYPES as readonly string[]).includes(type);
}

function buildGeneratedQuestionForExam(params: {
  type: IoeGeneratedQuestionType;
  maxWordLevel: WordLevel;
  words: readonly Word[];
  usedKeys: Set<string>;
  seed: SeedInput;
  topicTitlesVi?: Readonly<Record<string, string>>;
}): IoeExercise | undefined {
  const { type, maxWordLevel, words, usedKeys, seed, topicTitlesVi } = params;
  const rng = createRng(seed);

  if (type === 'Q8') {
    const imagePool = rng.shuffle(words.filter(hasUsableImage));
    if (imagePool.length < 2) {
      return undefined;
    }
    const preferred = imagePool.filter((w) => w.level <= maxWordLevel);
    const ordered = [...preferred, ...imagePool.filter((w) => w.level > maxWordLevel)];
    for (let offset = 0; offset < ordered.length; offset += 1) {
      const slice: Word[] = [];
      for (let k = 0; k < Math.min(4, ordered.length); k += 1) {
        slice.push(ordered[(offset + k) % ordered.length]);
      }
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
    return undefined;
  }

  const eligible = words.filter(
    (w) => isWordEligibleForIoeType(type, w) && !usedKeys.has(`ioe:${type}:${w.id}`),
  );
  const pool =
    eligible.length > 0 ? eligible : words.filter((w) => isWordEligibleForIoeType(type, w));
  if (pool.length === 0) {
    return undefined;
  }

  const exact = pool.filter((w) => w.level === maxWordLevel);
  const atOrBelow = pool.filter((w) => w.level <= maxWordLevel);
  const candidate = rng.pickOne(exact) ?? rng.pickOne(atOrBelow) ?? rng.pickOne(pool);

  if (!candidate) {
    return undefined;
  }

  const question = generateIoeQuestion(type, candidate, {
    pool: words,
    seed,
    topicTitlesVi,
  });
  usedKeys.add(question.questionKey);
  return question;
}

/**
 * Builds a timed mock IOE exam for the requested level (`'1' | '2' | '3'`),
 * reading `data/ioe/exam-config.json` or falling back to `DEFAULT_IOE_EXAM_CONFIG`.
 */
export function buildIoeExam(input: BuildIoeExamInput): BuiltIoeExam {
  const loaded = input.config
    ? { config: input.config, source: 'file' as const }
    : loadIoeExamConfig();

  const levelConfig = resolveExamLevelConfig(loaded.config, input.examLevel);
  const maxWordLevel = parseNumericExamLevel(input.examLevel);
  const staticQuestions = input.staticQuestions ?? loadStaticIoeQuestions();
  const baseSeed = hashSeed(input.seed);

  const plannedCounts = allocateQuestionCountsByType(
    levelConfig.questionCount,
    levelConfig.typeWeights,
  );

  const usedKeys = new Set<string>();
  const questions: IoeExercise[] = [];
  let unfulfilledSlots = 0;

  const sortedTypes = Object.keys(plannedCounts).sort();
  for (const type of sortedTypes) {
    const needed = plannedCounts[type];
    if (!isGeneratedType(type)) {
      const staticPool = createRng(deriveSeed(baseSeed, 'static', type)).shuffle(
        staticQuestions.filter((q) => q.type === type && !usedKeys.has(`ioe:static:${q.id}`)),
      );
      const preferred = staticPool.filter((q) => q.level <= maxWordLevel);
      const ordered = [...preferred, ...staticPool.filter((q) => q.level > maxWordLevel)];
      const taken = ordered.slice(0, needed);
      for (const q of taken) {
        usedKeys.add(`ioe:static:${q.id}`);
        questions.push(toStaticIoeWrapper(q, deriveSeed(baseSeed, 'static-opts', q.id)));
      }
      unfulfilledSlots += needed - taken.length;
      continue;
    }

    for (let i = 0; i < needed; i += 1) {
      const q = buildGeneratedQuestionForExam({
        type,
        maxWordLevel,
        words: input.words,
        usedKeys,
        seed: deriveSeed(baseSeed, 'exam', type, i),
        topicTitlesVi: input.topicTitlesVi,
      });
      if (q) {
        questions.push(q);
      } else {
        unfulfilledSlots += 1;
      }
    }
  }

  // Fill any unfulfilled slots (e.g., static types before CT06 exists) using available generated types
  const availableGenTypes = IOE_GENERATED_TYPES.filter((type) =>
    input.words.some((w) => isWordEligibleForIoeType(type, w)),
  );
  for (let extra = 0; extra < unfulfilledSlots && availableGenTypes.length > 0; extra += 1) {
    const type = availableGenTypes[extra % availableGenTypes.length];
    const q = buildGeneratedQuestionForExam({
      type,
      maxWordLevel,
      words: input.words,
      usedKeys,
      seed: deriveSeed(baseSeed, 'fill', extra, type),
      topicTitlesVi: input.topicTitlesVi,
    });
    if (q) {
      questions.push(q);
    }
  }

  const orderedQuestions = createRng(deriveSeed(baseSeed, 'exam-order')).shuffle(questions);
  const typeCounts: Record<string, number> = {};
  for (const q of orderedQuestions) {
    typeCounts[q.type] = (typeCounts[q.type] ?? 0) + 1;
  }

  return {
    examId: input.examId ?? `ioe_exam_${input.examLevel}_${baseSeed.toString(36)}`,
    examLevel: input.examLevel,
    levelConfig,
    configSource: loaded.source,
    durationSec: levelConfig.durationSec,
    questionCount: orderedQuestions.length,
    questions: orderedQuestions,
    typeCounts,
  };
}

/**
 * Scores a completed mock IOE exam, returning breakdown by type, by skill,
 * top 5 weakest skills to practice (docs/01 F24), and wrong items for the mistake notebook.
 */
export function scoreIoeExam(
  exam: Pick<BuiltIoeExam, 'examId' | 'examLevel' | 'questions'>,
  submissions: readonly ExamSubmissionItem[] | Readonly<Record<string, IoeAnswerInput>>,
  durationSec: number,
): IoeExamScoreReport {
  const answerMap = new Map<string, IoeAnswerInput>();
  if (Array.isArray(submissions)) {
    for (const item of submissions) {
      answerMap.set(item.questionKey, item.answer);
    }
  } else {
    for (const [key, value] of Object.entries(submissions)) {
      answerMap.set(key, value);
    }
  }

  const byType: Record<string, [correct: number, total: number]> = {};
  const bySkill: Record<string, [correct: number, total: number]> = {};
  const wrongItems: ExamWrongItem[] = [];
  let score = 0;

  for (const question of exam.questions) {
    const userAnswer = answerMap.get(question.questionKey);
    const result =
      userAnswer !== undefined
        ? checkIoeAnswer(question, userAnswer)
        : { correct: false, expected: '', wrongSlotIndices: [] };

    const typeTuple = byType[question.type] ?? [0, 0];
    typeTuple[1] += 1;
    if (result.correct) {
      typeTuple[0] += 1;
    }
    byType[question.type] = typeTuple;

    const skillTuple = bySkill[question.skill] ?? [0, 0];
    skillTuple[1] += 1;
    if (result.correct) {
      skillTuple[0] += 1;
    }
    bySkill[question.skill] = skillTuple;

    if (result.correct) {
      score += 1;
    } else {
      wrongItems.push({
        questionKey: question.questionKey,
        question,
        userAnswer,
        expected: result.expected,
        explainVi: question.explainVi,
      });
    }
  }

  const totalQuestions = exam.questions.length;
  const accuracy = totalQuestions === 0 ? 1 : score / totalQuestions;
  const percentage = Math.round(accuracy * 100);

  const weakestSkills = Object.entries(bySkill)
    .filter(([, [correct, total]]) => total > 0 && correct < total)
    .sort(([skillA, [corrA, totA]], [skillB, [corrB, totB]]) => {
      const accA = corrA / totA;
      const accB = corrB / totB;
      if (accA !== accB) {
        return accA - accB;
      }
      const wrongA = totA - corrA;
      const wrongB = totB - corrB;
      if (wrongA !== wrongB) {
        return wrongB - wrongA;
      }
      return skillA.localeCompare(skillB);
    })
    .slice(0, 5)
    .map(([skill]) => skill);

  return {
    examId: exam.examId,
    examLevel: exam.examLevel,
    score,
    totalQuestions,
    accuracy,
    percentage,
    durationSec: Math.max(0, Math.trunc(durationSec)),
    byType,
    bySkill,
    weakestSkills,
    wrongItems,
  };
}
