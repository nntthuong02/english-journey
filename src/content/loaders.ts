import type { z } from 'zod';
import {
  DialogSchema,
  SentencesFileSchema,
  ShowAndTellTopicSchema,
  StorySchema,
  TopicsFileSchema,
  VideoItemSchema,
  WordsFileSchema,
} from './schemas';
import { decodeUtf8Mojibake } from './textEncoding';
import type {
  ContentBundle,
  Dialog,
  SentencePattern,
  ShowAndTellTopic,
  Story,
  Topic,
  VideoItem,
  Word,
} from './types';

// Eager glob ensures missing JSON files (e.g. sentences.json before CT02) never break build.
const bundledDataFiles = import.meta.glob('../../data/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

const bundledDialogFiles = import.meta.glob('../../data/dialogs/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

const bundledStoryFiles = import.meta.glob('../../data/stories/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

function findDataEntry(dataMap: Record<string, unknown>, fileName: string): unknown {
  const direct = dataMap[fileName];
  if (direct !== undefined) {
    return direct;
  }
  const suffix = `/${fileName}`;
  for (const [key, value] of Object.entries(dataMap)) {
    if (key === fileName || key.endsWith(suffix)) {
      return value;
    }
  }
  return undefined;
}

export function stripUtf8Bom(raw: string): string {
  return raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
}

function parseMaybeBomJson(raw: unknown): unknown {
  if (typeof raw !== 'string') {
    return raw;
  }
  return JSON.parse(stripUtf8Bom(raw)) as unknown;
}

function parseOptionalCollection<T>(
  dataMap: Record<string, unknown>,
  fileName: string,
  schema: z.ZodType<T[]>,
  override?: unknown,
): T[] {
  const raw = override !== undefined ? override : findDataEntry(dataMap, fileName);
  if (raw === undefined || raw === null) {
    return [];
  }
  return schema.parse(parseMaybeBomJson(raw));
}

function parseDirectoryCollection<T extends { id: string }>(
  dataMap: Record<string, unknown>,
  schema: z.ZodType<T>,
  override?: unknown[],
): T[] {
  const entries =
    override !== undefined
      ? override
      : Object.keys(dataMap)
          .sort()
          .map((key) => dataMap[key]);
  return entries
    .map((entry) => schema.parse(parseMaybeBomJson(entry)))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export interface ContentLoaders {
  loadTopics: (rawOverride?: unknown) => Topic[];
  loadWords: (rawOverride?: unknown) => Word[];
  loadIoeWords: (rawOverride?: unknown) => Word[];
  loadAllWords: () => Word[];
  loadSentences: (rawOverride?: unknown) => SentencePattern[];
  loadDialogs: (rawOverride?: unknown[]) => Dialog[];
  loadStories: (rawOverride?: unknown[]) => Story[];
  loadVideos: (rawOverride?: unknown) => VideoItem[];
  loadShowAndTellTopics: (rawOverride?: unknown) => ShowAndTellTopic[];
  loadAllContent: () => ContentBundle;
  getTopicById: (id: string) => Topic | undefined;
  getWordsByTopic: (topicId: string) => Word[];
  getWordById: (id: string) => Word | undefined;
  getSentencesByTopic: (topicId: string) => SentencePattern[];
  getDialogById: (id: string) => Dialog | undefined;
  getDialogsByTopic: (topicId: string) => Dialog[];
  getStoryById: (id: string) => Story | undefined;
  getStoriesByTopic: (topicId: string) => Story[];
  getVideoById: (id: string) => VideoItem | undefined;
  getVideosByTopic: (topicId: string) => VideoItem[];
  getShowAndTellById: (id: string) => ShowAndTellTopic | undefined;
  getShowAndTellByTopic: (topicId: string) => ShowAndTellTopic[];
}

const VideosFileSchema = VideoItemSchema.array();
const ShowAndTellFileSchema = ShowAndTellTopicSchema.array();

/**
 * Creates content loaders backed by the provided JSON map (defaults to bundled data/*.json).
 * Missing files safely return an empty array without throwing.
 */
export function createContentLoaders(
  dataMap: Record<string, unknown> = bundledDataFiles,
  dialogMap: Record<string, unknown> = bundledDialogFiles,
  storyMap: Record<string, unknown> = bundledStoryFiles,
): ContentLoaders {
  const loadTopics = (rawOverride?: unknown): Topic[] =>
    parseOptionalCollection(dataMap, 'topics.json', TopicsFileSchema, rawOverride);

  const loadWords = (rawOverride?: unknown): Word[] =>
    parseOptionalCollection(dataMap, 'words.json', WordsFileSchema, rawOverride);

  const loadIoeWords = (rawOverride?: unknown): Word[] =>
    parseOptionalCollection(dataMap, 'words-ioe.json', WordsFileSchema, rawOverride).map((w) => ({
      ...w,
      ipa: decodeUtf8Mojibake(w.ipa),
      vi: decodeUtf8Mojibake(w.vi),
      example: {
        ...w.example,
        vi: decodeUtf8Mojibake(w.example.vi),
      },
    }));

  const loadAllWords = (): Word[] => {
    const merged = new Map<string, Word>();
    for (const w of loadWords()) {
      merged.set(w.id, w);
    }
    for (const w of loadIoeWords()) {
      if (!merged.has(w.id)) {
        merged.set(w.id, w);
      }
    }
    return Array.from(merged.values());
  };

  const loadSentences = (rawOverride?: unknown): SentencePattern[] =>
    parseOptionalCollection(dataMap, 'sentences.json', SentencesFileSchema, rawOverride);

  const loadDialogs = (rawOverride?: unknown[]): Dialog[] =>
    parseDirectoryCollection(dialogMap, DialogSchema, rawOverride);

  const loadStories = (rawOverride?: unknown[]): Story[] =>
    parseDirectoryCollection(storyMap, StorySchema, rawOverride);

  const loadVideos = (rawOverride?: unknown): VideoItem[] =>
    parseOptionalCollection(dataMap, 'videos.json', VideosFileSchema, rawOverride);

  const loadShowAndTellTopics = (rawOverride?: unknown): ShowAndTellTopic[] =>
    parseOptionalCollection(dataMap, 'show-and-tell.json', ShowAndTellFileSchema, rawOverride);

  const loadAllContent = (): ContentBundle => ({
    topics: loadTopics(),
    words: loadWords(),
    sentences: loadSentences(),
  });

  const getTopicById = (id: string): Topic | undefined =>
    loadTopics().find((topic) => topic.id === id);

  const getWordsByTopic = (topicId: string): Word[] =>
    loadWords().filter((word) => word.topic === topicId);

  const getWordById = (id: string): Word | undefined => loadAllWords().find((word) => word.id === id);

  const getSentencesByTopic = (topicId: string): SentencePattern[] =>
    loadSentences().filter((pattern) => pattern.topic === topicId);

  const getDialogById = (id: string): Dialog | undefined =>
    loadDialogs().find((dialog) => dialog.id === id);

  const getDialogsByTopic = (topicId: string): Dialog[] =>
    loadDialogs().filter((dialog) => dialog.topic === topicId);

  const getStoryById = (id: string): Story | undefined =>
    loadStories().find((story) => story.id === id);

  const getStoriesByTopic = (topicId: string): Story[] =>
    loadStories().filter((story) => story.topic === topicId);

  const getVideoById = (id: string): VideoItem | undefined =>
    loadVideos().find((video) => video.id === id);

  const getVideosByTopic = (topicId: string): VideoItem[] =>
    loadVideos().filter((video) => video.topic === topicId);

  const getShowAndTellById = (id: string): ShowAndTellTopic | undefined =>
    loadShowAndTellTopics().find((item) => item.id === id);

  const getShowAndTellByTopic = (topicId: string): ShowAndTellTopic[] =>
    loadShowAndTellTopics().filter((item) => item.topic === topicId);

  return {
    loadTopics,
    loadWords,
    loadIoeWords,
    loadAllWords,
    loadSentences,
    loadDialogs,
    loadStories,
    loadVideos,
    loadShowAndTellTopics,
    loadAllContent,
    getTopicById,
    getWordsByTopic,
    getWordById,
    getSentencesByTopic,
    getDialogById,
    getDialogsByTopic,
    getStoryById,
    getStoriesByTopic,
    getVideoById,
    getVideosByTopic,
    getShowAndTellById,
    getShowAndTellByTopic,
  };
}

const defaultLoaders = createContentLoaders();

export const {
  loadTopics,
  loadWords,
  loadIoeWords,
  loadAllWords,
  loadSentences,
  loadDialogs,
  loadStories,
  loadVideos,
  loadShowAndTellTopics,
  loadAllContent,
  getTopicById,
  getWordsByTopic,
  getWordById,
  getSentencesByTopic,
  getDialogById,
  getDialogsByTopic,
  getStoryById,
  getStoriesByTopic,
  getVideoById,
  getVideosByTopic,
  getShowAndTellById,
  getShowAndTellByTopic,
} = defaultLoaders;
