import type { Word, WordAudio, WordImage } from '../content/types';
import type { LeitnerBox, PracticeLevel, WordProgressRecord } from '../db/types';
import type { SeedInput } from './random';

export type HidingPriorityTier = 'error' | 'phonics' | 'vowel' | 'random';

export interface WordSlot {
  index: number;
  char: string;
  isHidden: boolean;
  isFixedPunctuation: boolean;
}

export interface HiddenSlotReason {
  index: number;
  char: string;
  tier: HidingPriorityTier;
}

export interface HiddenWordMask {
  wordId: string;
  originalWord: string;
  chars: string[];
  hiddenIndices: number[];
  slots: WordSlot[];
  maskedDisplay: string;
  missingLetters: string[];
  reasons: HiddenSlotReason[];
}

export interface LetterTile {
  id: string;
  char: string;
}

export interface PictureOption {
  wordId: string;
  word: string;
  vi: string;
  image: WordImage;
}

export interface L1ListenPickExercise {
  kind: 'L1';
  id: string;
  wordId: string;
  word: string;
  vi: string;
  audio: WordAudio;
  options: PictureOption[];
  answerIndex: number;
}

export interface L2MissingOneExercise {
  kind: 'L2';
  id: string;
  wordId: string;
  word: string;
  vi: string;
  audio: WordAudio;
  image: WordImage;
  phonicsFocus: string[];
  mask: HiddenWordMask;
  choices: LetterTile[];
  expectedLetters: string[];
}

export interface L3MissingVowelsOrTwoExercise {
  kind: 'L3';
  id: string;
  wordId: string;
  word: string;
  vi: string;
  audio: WordAudio;
  image: WordImage;
  phonicsFocus: string[];
  mask: HiddenWordMask;
  choices: LetterTile[];
  expectedLetters: string[];
}

export interface L4ScrambleExercise {
  kind: 'L4';
  id: string;
  wordId: string;
  word: string;
  vi: string;
  audio: WordAudio;
  image: WordImage;
  slots: WordSlot[];
  tiles: LetterTile[];
  expectedLetters: string[];
}

export interface MatchPairItem {
  pairId: string;
  wordId: string;
  word: string;
  vi: string;
  audio: WordAudio;
  image: WordImage;
  cue?: string;
}

export interface L5MatchWordImageExercise {
  kind: 'L5';
  id: string;
  wordIds: string[];
  pairs: MatchPairItem[];
  leftItems: Array<{ pairId: string; wordId: string; label: string; audio: WordAudio }>;
  rightItems: Array<{ pairId: string; wordId: string; image: WordImage; alt: string }>;
}

export interface L6MatchHalfWordImageExercise {
  kind: 'L6';
  id: string;
  wordIds: string[];
  pairs: MatchPairItem[];
  leftItems: Array<{
    pairId: string;
    wordId: string;
    cue: string;
    fullWord: string;
    audio: WordAudio;
  }>;
  rightItems: Array<{ pairId: string; wordId: string; image: WordImage; alt: string }>;
}

export interface L7ListenTypeExercise {
  kind: 'L7';
  id: string;
  wordId: string;
  word: string;
  vi: string;
  audio: WordAudio;
  image: WordImage;
  slots: WordSlot[];
  keyboardKeys: string[];
  expectedLetters: string[];
}

export type SingleWordExercise =
  | L1ListenPickExercise
  | L2MissingOneExercise
  | L3MissingVowelsOrTwoExercise
  | L4ScrambleExercise
  | L7ListenTypeExercise;

export type MatchExercise = L5MatchWordImageExercise | L6MatchHalfWordImageExercise;

export type PracticeExercise = SingleWordExercise | MatchExercise;

export interface ExerciseCheckResult {
  correct: boolean;
  expected: string;
  wrongSlotIndices: number[];
  letterErrorKeys: string[];
}

export interface PracticeSessionEntry {
  exercise: PracticeExercise;
  source: 'topic' | 'review';
  wordIds: string[];
  level: PracticeLevel;
}

export interface BuiltPracticeSession {
  mode: 'topic' | 'review';
  topicId: string | null;
  seed: number;
  today: string;
  newWordIds: string[];
  reviewWordIds: string[];
  entries: PracticeSessionEntry[];
  isEmpty: boolean;
}

export interface BuildPracticeSessionInput {
  mode: 'topic' | 'review';
  topicId?: string;
  topicWords?: readonly Word[];
  allWords: readonly Word[];
  progressRecords: readonly WordProgressRecord[];
  today: Date | string;
  seed: SeedInput;
  maxNewWords?: number;
  maxReviewWords?: number;
  matchPairCount?: number;
  allowedLevelsOverride?: readonly PracticeLevel[];
}

export interface SessionSummary {
  totalItems: number;
  correctCount: number;
  accuracy: number;
  stars: 1 | 2 | 3;
}

export function isBoxEligibleForMatch(box: LeitnerBox | 0 | undefined): boolean {
  return box === undefined || box === 0 || box === 1 || box === 2;
}
