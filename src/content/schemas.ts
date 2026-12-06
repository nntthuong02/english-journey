import { z } from 'zod';
import type {
  Dialog,
  IoeExamConfig,
  IoeQuestion,
  SentencePattern,
  ShowAndTellTopic,
  Story,
  Topic,
  VideoItem,
  Word,
} from './types';

export const SNAKE_CASE_ID_REGEX = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;
export const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export const SnakeCaseIdSchema = z
  .string()
  .regex(SNAKE_CASE_ID_REGEX, 'ID must be lowercase snake_case');

export const NonEmptyStringSchema = z.string().trim().min(1);

export const ContentPackSchema = z.enum(['core', 'ioe']);

export const WordPosSchema = z.enum([
  'noun',
  'verb',
  'adjective',
  'adverb',
  'phrase',
  'number',
  'pronoun',
  'preposition',
  'determiner',
  'conjunction',
  'interjection',
  'question',
]);

export const WordImageKindSchema = z.enum(['object', 'scene', 'none']);

export const WordLevelSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);

export const TopicSchema = z.object({
  id: SnakeCaseIdSchema,
  order: z.number().int().positive(),
  title: NonEmptyStringSchema,
  titleVi: NonEmptyStringSchema,
  color: z.string().regex(HEX_COLOR_REGEX, 'Color must be a 6-digit hex code'),
  island: NonEmptyStringSchema,
  pack: ContentPackSchema,
}) satisfies z.ZodType<Topic>;

export const TopicsFileSchema = z.array(TopicSchema);

export const WordExampleSchema = z.object({
  id: SnakeCaseIdSchema,
  en: NonEmptyStringSchema,
  vi: NonEmptyStringSchema,
});

export const WordImageSchema = z.object({
  kind: WordImageKindSchema,
  hint: NonEmptyStringSchema,
  file: NonEmptyStringSchema.nullable(),
});

export const WordAudioSchema = z.object({
  normal: NonEmptyStringSchema,
  slow: NonEmptyStringSchema,
});

export const WordSchema = z.object({
  id: SnakeCaseIdSchema,
  word: NonEmptyStringSchema,
  topic: SnakeCaseIdSchema,
  pack: ContentPackSchema,
  pos: WordPosSchema,
  ipa: z
    .string()
    .trim()
    .regex(/^\/.+\/$/, 'IPA must be enclosed in slashes /.../'),
  syllables: z.array(NonEmptyStringSchema).min(1),
  phonicsFocus: z.array(NonEmptyStringSchema).min(1),
  vi: NonEmptyStringSchema,
  example: WordExampleSchema,
  image: WordImageSchema,
  audio: WordAudioSchema,
  confusables: z.array(SnakeCaseIdSchema),
  level: WordLevelSchema,
}) satisfies z.ZodType<Word>;

export const WordsFileSchema = z.array(WordSchema);

export const SentenceLineSchema = z.object({
  id: SnakeCaseIdSchema,
  en: NonEmptyStringSchema,
  vi: NonEmptyStringSchema,
  slots: z.record(z.string(), NonEmptyStringSchema).optional(),
});

export const SentencePatternSchema = z.object({
  id: SnakeCaseIdSchema,
  topic: SnakeCaseIdSchema,
  pattern: NonEmptyStringSchema,
  lines: z.array(SentenceLineSchema).min(1),
}) satisfies z.ZodType<SentencePattern>;

export const SentencesFileSchema = z.array(SentencePatternSchema);

export const DialogCharacterSchema = z.object({
  id: SnakeCaseIdSchema,
  name: NonEmptyStringSchema,
  voice: NonEmptyStringSchema,
});

export const DialogLineSchema = z.object({
  id: SnakeCaseIdSchema,
  by: SnakeCaseIdSchema,
  en: NonEmptyStringSchema,
  vi: NonEmptyStringSchema,
  audio: NonEmptyStringSchema.optional(),
});

export const DialogChoiceSchema = z
  .object({
    after: SnakeCaseIdSchema,
    options: z.array(NonEmptyStringSchema).min(2),
    answer: z.number().int().nonnegative(),
  })
  .refine((choice) => choice.answer < choice.options.length, {
    message: 'answer index out of range',
    path: ['answer'],
  });

export const DialogSchema = z.object({
  id: SnakeCaseIdSchema,
  topic: SnakeCaseIdSchema,
  title: NonEmptyStringSchema,
  characters: z.array(DialogCharacterSchema).min(1),
  scene: NonEmptyStringSchema,
  lines: z.array(DialogLineSchema).min(1),
  choose: z.array(DialogChoiceSchema).optional(),
}) satisfies z.ZodType<Dialog>;

export const WordTimestampSchema = z.tuple([z.number().nonnegative(), z.number().nonnegative()]);

export const StoryPageSchema = z.object({
  n: z.number().int().positive(),
  image: NonEmptyStringSchema,
  text: NonEmptyStringSchema,
  words: z.array(NonEmptyStringSchema),
  audio: NonEmptyStringSchema,
  timings: z.array(WordTimestampSchema).optional(),
});

export const StoryQuizItemSchema = z
  .object({
    q: NonEmptyStringSchema,
    qVi: NonEmptyStringSchema,
    type: NonEmptyStringSchema,
    options: z.array(NonEmptyStringSchema).min(2),
    answer: z.number().int().nonnegative(),
  })
  .refine((item) => item.answer < item.options.length, {
    message: 'answer index out of range',
    path: ['answer'],
  });

export const StoryPictureMapSchema = z.object({
  slots: z.array(NonEmptyStringSchema).min(1),
  pages: z.array(z.number().int().positive()).min(1),
});

export const StoryMindMapBranchSchema = z.object({
  key: NonEmptyStringSchema,
  label: NonEmptyStringSchema,
  items: z.array(NonEmptyStringSchema),
});

export const StoryMindMapSchema = z.object({
  center: z.object({
    label: NonEmptyStringSchema,
    image: NonEmptyStringSchema,
  }),
  branches: z.array(StoryMindMapBranchSchema).min(1),
});

export const StoryRetellSchema = z.object({
  level1: z.array(NonEmptyStringSchema),
  level2: z.array(NonEmptyStringSchema),
});

export const StorySchema = z.object({
  id: SnakeCaseIdSchema,
  topic: SnakeCaseIdSchema,
  title: NonEmptyStringSchema,
  knownWordRatio: z.number().min(0).max(1),
  pages: z.array(StoryPageSchema).min(1),
  quiz: z.array(StoryQuizItemSchema),
  pictureMap: StoryPictureMapSchema,
  mindMap: StoryMindMapSchema,
  retell: StoryRetellSchema,
}) satisfies z.ZodType<Story>;

export const IoeQuestionSchema = z
  .object({
    id: SnakeCaseIdSchema,
    type: NonEmptyStringSchema,
    topic: SnakeCaseIdSchema,
    level: WordLevelSchema,
    skill: NonEmptyStringSchema,
    stem: NonEmptyStringSchema,
    image: NonEmptyStringSchema.nullable(),
    audio: NonEmptyStringSchema.nullable(),
    options: z.array(NonEmptyStringSchema).min(2),
    answer: z.number().int().nonnegative(),
    explainVi: NonEmptyStringSchema,
  })
  .refine((q) => q.answer < q.options.length, {
    message: 'answer index out of range',
    path: ['answer'],
  }) satisfies z.ZodType<IoeQuestion>;

export const IoeExamLevelConfigSchema = z.object({
  questionCount: z.number().int().positive(),
  durationSec: z.number().int().positive(),
  typeWeights: z.record(z.string(), z.number().nonnegative()),
});

export const IoeExamConfigSchema = z.record(
  z.string(),
  IoeExamLevelConfigSchema,
) satisfies z.ZodType<IoeExamConfig>;

export const VideoViSourceSchema = z.enum(['caption', 'machine']);

export const VideoSegmentSchema = z.object({
  id: SnakeCaseIdSchema,
  start: z.number().nonnegative(),
  end: z.number().nonnegative(),
  text: NonEmptyStringSchema,
  vi: NonEmptyStringSchema.optional(),
  viSource: VideoViSourceSchema.optional(),
  role: NonEmptyStringSchema.nullable(),
});

export const VideoItemSchema = z.object({
  id: SnakeCaseIdSchema,
  youtubeId: z
    .string()
    .regex(/^[A-Za-z0-9_-]{11}$/, 'YouTube ID must be 11 characters')
    .nullable(),
  channel: NonEmptyStringSchema,
  title: NonEmptyStringSchema,
  topic: SnakeCaseIdSchema,
  level: WordLevelSchema,
  embeddable: z.boolean(),
  checkedAt: NonEmptyStringSchema.nullable(),
  segments: z.array(VideoSegmentSchema),
  dubRole: NonEmptyStringSchema.nullable(),
  keywords: z.array(NonEmptyStringSchema),
}) satisfies z.ZodType<VideoItem>;

export const VideosFileSchema = z.array(VideoItemSchema);

export const ShowAndTellFrameSchema = z.object({
  open: NonEmptyStringSchema,
  intro: NonEmptyStringSchema,
  close: NonEmptyStringSchema,
});

export const ShowAndTellStepSchema = z.object({
  template: NonEmptyStringSchema,
  choices: z.record(z.string(), z.array(NonEmptyStringSchema).min(1)),
});

export const ShowAndTellTopicSchema = z.object({
  id: SnakeCaseIdSchema,
  topic: SnakeCaseIdSchema,
  title: NonEmptyStringSchema,
  frame: ShowAndTellFrameSchema,
  level1: z.array(ShowAndTellStepSchema).min(1),
}) satisfies z.ZodType<ShowAndTellTopic>;
