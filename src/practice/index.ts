export { createRng, deriveSeed, hashSeed, type SeedInput, type SeededRng } from './random';

export {
  COMMON_LETTERS,
  CONFUSABLE_LETTERS,
  buildFullWordSlots,
  findPhonicsFocusIndices,
  isAsciiLetter,
  parseLetterErrorCounts,
  pickLetterDistractors,
  selectHiddenIndices,
  type SelectHiddenOptions,
} from './hiding';

export {
  buildHalfWordCue,
  checkExerciseAnswer,
  generateExerciseForLevel,
  generateL1,
  generateL2,
  generateL3,
  generateL4,
  generateL5,
  generateL6,
  generateL7,
  type ExerciseUserInput,
  type GenerateExerciseContext,
} from './generators';

export { buildPracticeSession, pickLevelForWord, summarizeSession } from './session';

export {
  isBoxEligibleForMatch,
  type BuildPracticeSessionInput,
  type BuiltPracticeSession,
  type ExerciseCheckResult,
  type HiddenSlotReason,
  type HiddenWordMask,
  type HidingPriorityTier,
  type L1ListenPickExercise,
  type L2MissingOneExercise,
  type L3MissingVowelsOrTwoExercise,
  type L4ScrambleExercise,
  type L5MatchWordImageExercise,
  type L6MatchHalfWordImageExercise,
  type L7ListenTypeExercise,
  type LetterTile,
  type MatchExercise,
  type MatchPairItem,
  type PictureOption,
  type PracticeExercise,
  type PracticeSessionEntry,
  type SessionSummary,
  type SingleWordExercise,
  type WordSlot,
} from './types';
