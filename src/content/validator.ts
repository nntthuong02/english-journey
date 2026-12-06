import type { z } from 'zod';
import { SentencesFileSchema, TopicsFileSchema, VideosFileSchema, WordsFileSchema } from './schemas';
import type { SentencePattern, Topic, VideoItem, Word } from './types';

export const DEFAULT_MIN_WORDS = 500;

export interface ValidationSummary {
  topicsCount: number;
  wordsCount: number;
  coreWordsCount: number;
  sentencesCount: number;
  videosCount: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  summary: ValidationSummary;
}

export interface ValidateContentInput {
  topics: unknown;
  words: unknown;
  sentences?: unknown;
  videos?: unknown;
  minWords?: number;
}

function formatZodIssues(prefix: string, issues: z.ZodIssue[]): string[] {
  return issues.map((issue) => {
    const path = issue.path.length > 0 ? `.${issue.path.join('.')}` : '';
    return `${prefix}${path}: ${issue.message}`;
  });
}

function collectDuplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) {
      duplicates.add(value);
    } else {
      seen.add(value);
    }
  }
  return [...duplicates];
}

function validateTopics(rawTopics: unknown, errors: string[]): Topic[] | null {
  if (rawTopics === undefined || rawTopics === null) {
    errors.push('topics.json: missing or unreadable file');
    return null;
  }

  const parsed = TopicsFileSchema.safeParse(rawTopics);
  if (!parsed.success) {
    errors.push(...formatZodIssues('topics.json', parsed.error.issues));
    return null;
  }

  const topics = parsed.data;
  if (topics.length === 0) {
    errors.push('topics.json: must contain at least 1 topic');
  }

  for (const dupId of collectDuplicates(topics.map((t) => t.id))) {
    errors.push(`topics.json: duplicate topic id "${dupId}"`);
  }

  const orderSeen = new Set<number>();
  for (const topic of topics) {
    if (orderSeen.has(topic.order)) {
      errors.push(`topics.json: duplicate order ${topic.order} (topic "${topic.id}")`);
    }
    orderSeen.add(topic.order);
  }

  return topics;
}

function validateWords(
  rawWords: unknown,
  minWords: number,
  topicIds: Set<string> | null,
  errors: string[],
): Word[] | null {
  if (rawWords === undefined || rawWords === null) {
    errors.push('words.json: missing or unreadable file');
    return null;
  }

  const parsed = WordsFileSchema.safeParse(rawWords);
  if (!parsed.success) {
    errors.push(...formatZodIssues('words.json', parsed.error.issues));
    return null;
  }

  const words = parsed.data;
  if (words.length < minWords) {
    errors.push(`words.json: expected at least ${minWords} words, found ${words.length}`);
  }

  for (const dupId of collectDuplicates(words.map((w) => w.id))) {
    errors.push(`words.json: duplicate word id "${dupId}"`);
  }

  for (const dupExId of collectDuplicates(words.map((w) => w.example.id))) {
    errors.push(`words.json: duplicate example id "${dupExId}"`);
  }

  const wordIds = new Set(words.map((w) => w.id));
  for (const word of words) {
    if (topicIds && !topicIds.has(word.topic)) {
      errors.push(`words.json: "${word.id}" references unknown topic "${word.topic}"`);
    }
    for (const dupConf of collectDuplicates(word.confusables)) {
      errors.push(`words.json: "${word.id}" has duplicate confusable "${dupConf}"`);
    }
    for (const confusable of word.confusables) {
      if (confusable === word.id) {
        errors.push(`words.json: "${word.id}" cannot list itself in confusables`);
      } else if (!wordIds.has(confusable)) {
        errors.push(`words.json: "${word.id}" references unknown confusable "${confusable}"`);
      }
    }
  }

  return words;
}

function validateSentences(
  rawSentences: unknown,
  topicIds: Set<string> | null,
  wordIds: Set<string> | null,
  errors: string[],
  warnings: string[],
): SentencePattern[] {
  if (rawSentences === undefined) {
    warnings.push('sentences.json: file not found yet (skipped until CT02)');
    return [];
  }

  const parsed = SentencesFileSchema.safeParse(rawSentences);
  if (!parsed.success) {
    errors.push(...formatZodIssues('sentences.json', parsed.error.issues));
    return [];
  }

  const patterns = parsed.data;
  for (const dupId of collectDuplicates(patterns.map((p) => p.id))) {
    errors.push(`sentences.json: duplicate pattern id "${dupId}"`);
  }

  const lineIds: string[] = [];
  for (const pattern of patterns) {
    if (topicIds && !topicIds.has(pattern.topic)) {
      errors.push(`sentences.json: "${pattern.id}" references unknown topic "${pattern.topic}"`);
    }
    for (const line of pattern.lines) {
      lineIds.push(line.id);
      if (line.slots && wordIds) {
        for (const target of Object.values(line.slots)) {
          if (target.startsWith('word:')) {
            const targetWordId = target.slice('word:'.length);
            if (!wordIds.has(targetWordId)) {
              errors.push(
                `sentences.json: line "${line.id}" slot references unknown word "${targetWordId}"`,
              );
            }
          }
        }
      }
    }
  }

  for (const dupLineId of collectDuplicates(lineIds)) {
    errors.push(`sentences.json: duplicate line id "${dupLineId}"`);
  }

  return patterns;
}

function validateVideos(
  rawVideos: unknown,
  topicIds: Set<string> | null,
  errors: string[],
  warnings: string[],
): VideoItem[] {
  if (rawVideos === undefined) {
    warnings.push('videos.json: file not found yet (skipped until CT07)');
    return [];
  }

  const parsed = VideosFileSchema.safeParse(rawVideos);
  if (!parsed.success) {
    errors.push(...formatZodIssues('videos.json', parsed.error.issues));
    return [];
  }

  const videos = parsed.data;
  for (const dupId of collectDuplicates(videos.map((v) => v.id))) {
    errors.push(`videos.json: duplicate video id "${dupId}"`);
  }

  for (const video of videos) {
    if (topicIds && !topicIds.has(video.topic)) {
      errors.push(`videos.json: "${video.id}" references unknown topic "${video.topic}"`);
    }

    if (video.youtubeId !== null && !video.embeddable) {
      errors.push(
        `videos.json: "${video.id}" has youtubeId "${video.youtubeId}" so embeddable must be true`,
      );
    }

    for (const dupSegId of collectDuplicates(video.segments.map((s) => s.id))) {
      errors.push(`videos.json: "${video.id}" has duplicate segment id "${dupSegId}"`);
    }

    for (const seg of video.segments) {
      if (!(seg.start < seg.end)) {
        errors.push(
          `videos.json: "${video.id}" segment "${seg.id}" must satisfy start < end (${seg.start} >= ${seg.end})`,
        );
      }
    }

    const sortedSegs = [...video.segments].sort((a, b) =>
      a.start !== b.start ? a.start - b.start : a.end - b.end,
    );
    for (let i = 1; i < sortedSegs.length; i += 1) {
      const prev = sortedSegs[i - 1];
      const curr = sortedSegs[i];
      if (curr.start < prev.end) {
        errors.push(
          `videos.json: "${video.id}" segments "${prev.id}" (${prev.start}-${prev.end}) and "${curr.id}" (${curr.start}-${curr.end}) overlap`,
        );
      }
    }
  }

  return videos;
}

/**
 * Validates topics, words, and optional sentences/videos against Zod schemas,
 * uniqueness constraints, minimum 500-word requirement, and cross-references.
 */
export function validateContentBundle(input: ValidateContentInput): ValidationResult {
  const minWords = input.minWords ?? DEFAULT_MIN_WORDS;
  const errors: string[] = [];
  const warnings: string[] = [];

  const topics = validateTopics(input.topics, errors);
  const topicIds = topics ? new Set(topics.map((t) => t.id)) : null;

  const words = validateWords(input.words, minWords, topicIds, errors);
  const wordIds = words ? new Set(words.map((w) => w.id)) : null;

  const sentences = validateSentences(input.sentences, topicIds, wordIds, errors, warnings);
  const videos = validateVideos(input.videos, topicIds, errors, warnings);

  const coreWordsCount = words ? words.filter((w) => w.pack === 'core').length : 0;

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    summary: {
      topicsCount: topics?.length ?? 0,
      wordsCount: words?.length ?? 0,
      coreWordsCount,
      sentencesCount: sentences.length,
      videosCount: videos.length,
    },
  };
}
