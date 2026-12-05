import type {
  IoeExamConfig,
  IoeExamLevelConfig,
  IoeQuestion,
  Word,
  WordAudio,
  WordImage,
  WordLevel,
  WordPos,
} from '../content/types';
import type { MistakeRecord } from '../db/types';
import { createRng, type SeedInput } from '../practice/random';
import type { HiddenWordMask, LetterTile, MatchPairItem, WordSlot } from '../practice/types';
import { decodeUtf8Mojibake } from '../content/textEncoding';

export type IoeGeneratedQuestionType = 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'Q7' | 'Q8';

export type IoeQuestionType = IoeGeneratedQuestionType | 'Q5' | 'Q6' | 'Q9' | 'Q10' | 'Q11';

export type IoeSkill =
  | 'listening:vocab'
  | 'listening:spelling'
  | 'reading:spelling'
  | 'vocab:anagram'
  | 'vocab:odd_one_out'
  | 'reading:matching';

export const IOE_GENERATED_TYPES: readonly IoeGeneratedQuestionType[] = [
  'Q1',
  'Q2',
  'Q3',
  'Q4',
  'Q7',
  'Q8',
];

export const IOE_GENERATED_SKILLS: readonly IoeSkill[] = [
  'listening:vocab',
  'listening:spelling',
  'reading:spelling',
  'vocab:anagram',
  'vocab:odd_one_out',
  'reading:matching',
];

export interface IoePictureOption {
  wordId: string;
  word: string;
  vi: string;
  image: WordImage;
}

export interface IoeWordOption {
  wordId: string;
  word: string;
  vi: string;
  topic: string;
  pos: WordPos;
  image: WordImage;
}

export interface IoeGeneratedQuestionBase {
  id: string;
  questionKey: string;
  type: IoeGeneratedQuestionType;
  topic: string;
  level: WordLevel;
  skill: IoeSkill;
  stem: string;
  stemVi: string;
  explainVi: string;
  wordId: string;
  wordIds: string[];
}

export interface IoeQ1Question extends IoeGeneratedQuestionBase {
  type: 'Q1';
  skill: 'listening:vocab';
  word: string;
  vi: string;
  audio: WordAudio;
  options: IoePictureOption[];
  answerIndex: number;
}

export interface IoeQ2Question extends IoeGeneratedQuestionBase {
  type: 'Q2';
  skill: 'listening:spelling';
  word: string;
  vi: string;
  audio: WordAudio;
  image: WordImage;
  mode: 'missing_letters' | 'full_word';
  slots: WordSlot[];
  maskedDisplay: string;
  choices: LetterTile[];
  expectedLetters: string[];
}

export interface IoeQ3Question extends IoeGeneratedQuestionBase {
  type: 'Q3';
  skill: 'reading:spelling';
  word: string;
  vi: string;
  audio: WordAudio;
  image: WordImage;
  mask: HiddenWordMask;
  choices: LetterTile[];
  expectedLetters: string[];
}

export interface IoeQ4Question extends IoeGeneratedQuestionBase {
  type: 'Q4';
  skill: 'vocab:anagram';
  word: string;
  vi: string;
  audio: WordAudio;
  image: WordImage;
  slots: WordSlot[];
  tiles: LetterTile[];
  expectedLetters: string[];
}

export interface IoeQ7Question extends IoeGeneratedQuestionBase {
  type: 'Q7';
  skill: 'vocab:odd_one_out';
  criterion: 'topic' | 'pos';
  majorityTopic: string;
  options: IoeWordOption[];
  answerIndex: number;
}

export interface IoeQ8Question extends IoeGeneratedQuestionBase {
  type: 'Q8';
  skill: 'reading:matching';
  pairs: MatchPairItem[];
  leftItems: Array<{ pairId: string; wordId: string; label: string; audio: WordAudio }>;
  rightItems: Array<{ pairId: string; wordId: string; image: WordImage; alt: string }>;
}

export type IoeGeneratedQuestion =
  IoeQ1Question | IoeQ2Question | IoeQ3Question | IoeQ4Question | IoeQ7Question | IoeQ8Question;

export interface IoeStaticQuestionWrapper {
  kind: 'static';
  id: string;
  questionKey: string;
  type: string;
  topic: string;
  level: WordLevel;
  skill: string;
  stem: string;
  image: string | null;
  audio: string | null;
  options: string[];
  answer: number;
  explainVi: string;
}

export type IoeExercise = IoeGeneratedQuestion | IoeStaticQuestionWrapper;

export type IoeAnswerInput = number | string | readonly string[] | Readonly<Record<string, string>>;

export interface IoeCheckResult {
  correct: boolean;
  expected: string;
  wrongSlotIndices: number[];
}

export interface GenerateIoeContext {
  pool: readonly Word[];
  seed: SeedInput;
  letterErrors?: Readonly<Record<string, number>>;
  matchTargets?: readonly Word[];
  pairCount?: number;
  optionCount?: number;
  topicTitlesVi?: Readonly<Record<string, string>>;
}

export interface IoeAttemptRecord {
  questionKey: string;
  type: string;
  skill: string;
  level: WordLevel;
  correct: boolean;
  answeredAt?: string;
}

export interface AdaptiveAccuracyStat {
  key: string;
  correct: number;
  total: number;
  accuracy: number;
}

export interface AdaptiveStats {
  windowSize: number;
  sampleCount: number;
  bySkill: Record<string, AdaptiveAccuracyStat>;
  byType: Record<string, AdaptiveAccuracyStat>;
  weakestSkills: string[];
}

export interface LevelPromotionEvaluation {
  promoted: boolean;
  currentLevel: WordLevel;
  nextLevel: WordLevel;
  recentAtLevelTotal: number;
  recentAtLevelCorrect: number;
}

export type AdaptiveSlotReason = 'weak_skill' | 'current_level' | 'next_level';

export interface AdaptivePlannedItem {
  question: IoeExercise;
  reason: AdaptiveSlotReason;
  targetSkill: string;
  targetLevel: WordLevel;
}

export interface AdaptiveRoundResult {
  roundSize: number;
  currentLevel: WordLevel;
  nextLevel: WordLevel;
  stats: AdaptiveStats;
  weakestSkillsUsed: string[];
  counts: Record<AdaptiveSlotReason, number>;
  items: AdaptivePlannedItem[];
}

export interface LoadedIoeConfig {
  config: IoeExamConfig;
  source: 'file' | 'default';
}

export interface BuildIoeExamInput {
  examLevel: string;
  words: readonly Word[];
  staticQuestions?: readonly IoeQuestion[];
  config?: IoeExamConfig;
  seed: SeedInput;
  examId?: string;
  topicTitlesVi?: Readonly<Record<string, string>>;
}

export interface BuiltIoeExam {
  examId: string;
  examLevel: string;
  levelConfig: IoeExamLevelConfig;
  configSource: 'file' | 'default';
  durationSec: number;
  questionCount: number;
  questions: IoeExercise[];
  typeCounts: Record<string, number>;
}

export interface ExamSubmissionItem {
  questionKey: string;
  answer: IoeAnswerInput;
}

export interface ExamWrongItem {
  questionKey: string;
  question: IoeExercise;
  userAnswer: IoeAnswerInput | undefined;
  expected: string;
  explainVi: string;
}

export interface IoeExamScoreReport {
  examId: string;
  examLevel: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  percentage: number;
  durationSec: number;
  byType: Record<string, [correct: number, total: number]>;
  bySkill: Record<string, [correct: number, total: number]>;
  weakestSkills: string[];
  wrongItems: ExamWrongItem[];
}

export type MistakeStage = 1 | 2;

export interface MistakeScheduleState {
  record: MistakeRecord;
  stage: MistakeStage;
}

export interface MistakeReviewOutcome {
  resolved: boolean;
  stage: MistakeStage;
  record: MistakeRecord | null;
}

export function isStaticIoeQuestion(question: IoeExercise): question is IoeStaticQuestionWrapper {
  return 'kind' in question && question.kind === 'static';
}

export function isGeneratedIoeQuestion(question: IoeExercise): question is IoeGeneratedQuestion {
  return !isStaticIoeQuestion(question);
}

export function toStaticIoeWrapper(
  q: IoeQuestion,
  shuffleSeed: SeedInput = q.id,
): IoeStaticQuestionWrapper {
  const indexed = q.options.map((opt, idx) => ({ opt, isAnswer: idx === q.answer }));
  const shuffled = createRng(shuffleSeed).shuffle(indexed);
  const nextAnswer = shuffled.findIndex((item) => item.isAnswer);

  return {
    kind: 'static',
    id: q.id,
    questionKey: `ioe:static:${q.id}`,
    type: q.type,
    topic: q.topic,
    level: q.level,
    skill: q.skill,
    stem: q.stem,
    image: q.image,
    audio: q.audio,
    options: shuffled.map((item) => item.opt),
    answer: nextAnswer >= 0 ? nextAnswer : q.answer,
    explainVi: decodeUtf8Mojibake(q.explainVi),
  };
}
