/**
 * Static content TypeScript types matching docs/06_DATA_SCHEMA.md.
 * All IDs are immutable snake_case identifiers once released.
 */

export type ContentPack = 'core' | 'ioe';

export type WordPos =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'phrase'
  | 'number'
  | 'pronoun'
  | 'preposition'
  | 'determiner'
  | 'conjunction'
  | 'interjection'
  | 'question';

export type WordImageKind = 'object' | 'scene' | 'none';

export type WordLevel = 1 | 2 | 3;

export interface Topic {
  id: string;
  order: number;
  title: string;
  titleVi: string;
  color: string;
  island: string;
  pack: ContentPack;
}

export interface WordExample {
  id: string;
  en: string;
  vi: string;
}

export interface WordImage {
  kind: WordImageKind;
  hint: string;
  file: string | null;
}

export interface WordAudio {
  normal: string;
  slow: string;
}

export interface Word {
  id: string;
  word: string;
  topic: string;
  pack: ContentPack;
  pos: WordPos;
  ipa: string;
  syllables: string[];
  phonicsFocus: string[];
  vi: string;
  example: WordExample;
  image: WordImage;
  audio: WordAudio;
  confusables: string[];
  level: WordLevel;
}

export interface SentenceLine {
  id: string;
  en: string;
  vi: string;
  slots?: Record<string, string>;
}

export interface SentencePattern {
  id: string;
  topic: string;
  pattern: string;
  lines: SentenceLine[];
}

export interface DialogCharacter {
  id: string;
  name: string;
  voice: string;
}

export interface DialogLine {
  id: string;
  by: string;
  en: string;
  vi: string;
  audio?: string;
}

export interface DialogChoice {
  after: string;
  options: string[];
  answer: number;
}

export interface Dialog {
  id: string;
  topic: string;
  title: string;
  characters: DialogCharacter[];
  scene: string;
  lines: DialogLine[];
  choose?: DialogChoice[];
}

export type WordTimestamp = [startSec: number, endSec: number];

export interface StoryPage {
  n: number;
  image: string;
  text: string;
  words: string[];
  audio: string;
  timings?: WordTimestamp[];
}

export interface StoryQuizItem {
  q: string;
  qVi: string;
  type: string;
  options: string[];
  answer: number;
}

export interface StoryPictureMap {
  slots: string[];
  pages: number[];
}

export interface StoryMindMapCenter {
  label: string;
  image: string;
}

export interface StoryMindMapBranch {
  key: string;
  label: string;
  items: string[];
}

export interface StoryMindMap {
  center: StoryMindMapCenter;
  branches: StoryMindMapBranch[];
}

export interface StoryRetell {
  level1: string[];
  level2: string[];
}

export interface Story {
  id: string;
  topic: string;
  title: string;
  knownWordRatio: number;
  pages: StoryPage[];
  quiz: StoryQuizItem[];
  pictureMap: StoryPictureMap;
  mindMap: StoryMindMap;
  retell: StoryRetell;
}

export interface IoeQuestion {
  id: string;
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

export interface IoeExamLevelConfig {
  questionCount: number;
  durationSec: number;
  typeWeights: Record<string, number>;
}

export type IoeExamConfig = Record<string, IoeExamLevelConfig>;

export type VideoViSource = 'caption' | 'machine';

export interface VideoSegment {
  id: string;
  start: number;
  end: number;
  text: string;
  vi?: string;
  viSource?: VideoViSource;
  role: string | null;
}

export interface VideoItem {
  id: string;
  youtubeId: string | null;
  channel: string;
  title: string;
  topic: string;
  level: WordLevel;
  embeddable: boolean;
  checkedAt: string | null;
  segments: VideoSegment[];
  dubRole: string | null;
  keywords: string[];
}

export interface ShowAndTellFrame {
  open: string;
  intro: string;
  close: string;
}

export interface ShowAndTellStep {
  template: string;
  choices: Record<string, string[]>;
}

export interface ShowAndTellTopic {
  id: string;
  topic: string;
  title: string;
  frame: ShowAndTellFrame;
  level1: ShowAndTellStep[];
}

export interface ContentBundle {
  topics: Topic[];
  words: Word[];
  sentences: SentencePattern[];
}
