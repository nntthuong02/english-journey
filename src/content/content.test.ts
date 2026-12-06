import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DialogSchema,
  IoeExamConfigSchema,
  IoeQuestionSchema,
  ShowAndTellTopicSchema,
  StorySchema,
  VideoItemSchema,
  createContentLoaders,
  getDialogById,
  getStoryById,
  getTopicById,
  getWordsByTopic,
  loadAllWords,
  loadDialogs,
  loadIoeWords,
  loadSentences,
  loadStories,
  loadTopics,
  loadWords,
  stripUtf8Bom,
  validateContentBundle,
} from './index';

describe('content loaders', () => {
  it('loads real data/topics.json, data/words.json, dialogs, and stories', () => {
    const topics = loadTopics();
    const words = loadWords();
    const sentences = loadSentences();
    const dialogs = loadDialogs();
    const stories = loadStories();

    expect(topics).toHaveLength(24);
    expect(words).toHaveLength(500);
    expect(Array.isArray(sentences)).toBe(true);
    expect(dialogs).toHaveLength(40);
    expect(stories).toHaveLength(30);
    expect(getTopicById('t05')?.title).toBe('School things');
    expect(getWordsByTopic('t05')).toHaveLength(25);
    expect(getDialogById('d_t01_hello')?.title).toBe('At the Classroom Door');
    expect(getStoryById('st_t05_lost_pencil')?.title).toBe('The Lost Pencil');

    const ioeWords = loadIoeWords();
    const allWords = loadAllWords();
    expect(ioeWords).toHaveLength(300);
    expect(allWords).toHaveLength(800);
    expect(ioeWords[0].vi).toBe('hai mươi mốt');
    expect(ioeWords[0].ipa).toBe('/ˌtwen.ti ˈwʌn/');
  });

  it('returns empty arrays without throwing when files do not exist', () => {
    const emptyLoaders = createContentLoaders({}, {}, {});

    expect(emptyLoaders.loadTopics()).toEqual([]);
    expect(emptyLoaders.loadWords()).toEqual([]);
    expect(emptyLoaders.loadSentences()).toEqual([]);
    expect(emptyLoaders.loadDialogs()).toEqual([]);
    expect(emptyLoaders.loadStories()).toEqual([]);
    expect(emptyLoaders.loadAllContent()).toEqual({
      topics: [],
      words: [],
      sentences: [],
    });
    expect(emptyLoaders.getTopicById('t05')).toBeUndefined();
    expect(emptyLoaders.getWordById('pen')).toBeUndefined();
  });

  it('supports lookup helpers when sentences are provided', () => {
    const topics = loadTopics();
    const words = loadWords();
    const customLoaders = createContentLoaders({
      'topics.json': topics,
      'words.json': words,
      'sentences.json': [
        {
          id: 'p_t05_whats_this',
          topic: 't05',
          pattern: "What's this? -> It's a ___.",
          lines: [
            { id: 's_t05_1', en: "What's this?", vi: 'Đây là cái gì?' },
            {
              id: 's_t05_2',
              en: "It's a pen.",
              vi: 'Đó là cái bút.',
              slots: { pen: 'word:pen' },
            },
          ],
        },
      ],
    });

    expect(customLoaders.loadSentences()).toHaveLength(1);
    expect(customLoaders.getSentencesByTopic('t05')).toHaveLength(1);
    expect(customLoaders.getWordById('pencil_case')?.vi).toBe('hộp bút');
  });

  it('handles UTF-8 BOM in raw JSON strings and real data/dialogs + data/stories files', () => {
    expect(stripUtf8Bom('\uFEFF{"a":1}')).toBe('{"a":1}');

    const storiesDir = resolve(process.cwd(), 'data/stories');
    const dialogsDir = resolve(process.cwd(), 'data/dialogs');
    expect(existsSync(storiesDir)).toBe(true);
    expect(existsSync(dialogsDir)).toBe(true);

    const rawStories: Record<string, string> = {};
    for (const file of readdirSync(storiesDir).filter((f) => f.endsWith('.json'))) {
      rawStories[`../../data/stories/${file}`] = readFileSync(resolve(storiesDir, file), 'utf8');
    }

    const rawDialogs: Record<string, string> = {};
    for (const file of readdirSync(dialogsDir).filter((f) => f.endsWith('.json'))) {
      rawDialogs[`../../data/dialogs/${file}`] = readFileSync(resolve(dialogsDir, file), 'utf8');
    }

    const bomLoaders = createContentLoaders(
      {
        'topics.json': `\uFEFF${JSON.stringify(loadTopics())}`,
        'words.json': `\uFEFF${JSON.stringify(loadWords())}`,
      },
      rawDialogs,
      rawStories,
    );

    expect(bomLoaders.loadTopics()).toHaveLength(24);
    expect(bomLoaders.loadWords()).toHaveLength(500);
    expect(bomLoaders.loadDialogs()).toHaveLength(40);
    expect(bomLoaders.loadStories()).toHaveLength(30);
    expect(bomLoaders.getStoryById('st_t05_lost_pencil')?.title).toBe('The Lost Pencil');
  });
});

describe('content validator', () => {
  it('passes validation on real topics.json and words.json', () => {
    const result = validateContentBundle({
      topics: loadTopics(),
      words: loadWords(),
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.summary.topicsCount).toBe(24);
    expect(result.summary.wordsCount).toBe(500);
    expect(result.summary.coreWordsCount).toBe(500);
  });

  it('fails when words count is below 500', () => {
    const topics = loadTopics().slice(0, 1);
    const words = loadWords().slice(0, 2);

    const result = validateContentBundle({ topics, words });

    expect(result.valid).toBe(false);
    expect(result.errors.some((err) => err.includes('expected at least 500 words'))).toBe(true);
  });

  it('fails on duplicate word id and duplicate topic id', () => {
    const topics = loadTopics();
    const words = loadWords();
    const dupTopics = [topics[0], topics[0], ...topics.slice(1)];
    const dupWords = [words[0], ...words.slice(0, 499)];

    const result = validateContentBundle({
      topics: dupTopics,
      words: dupWords,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((err) => err.includes('duplicate topic id'))).toBe(true);
    expect(result.errors.some((err) => err.includes('duplicate word id'))).toBe(true);
  });

  it('fails on invalid schema fields and broken references', () => {
    const topics = [
      {
        id: 't01',
        order: 1,
        title: 'Greetings',
        titleVi: 'Chào hỏi',
        color: 'blue', // invalid hex
        island: 'img/islands/t01.webp',
        pack: 'core',
      },
    ];
    const words = [
      {
        id: 'hello',
        word: 'hello',
        topic: 't99', // unknown topic
        pack: 'core',
        pos: 'interjection',
        ipa: 'hello', // missing slashes
        syllables: ['hel', 'lo'],
        phonicsFocus: ['e'],
        vi: 'xin chào',
        example: { id: 's_hello_1', en: 'Hello!', vi: 'Xin chào!' },
        image: { kind: 'scene', hint: 'Two kids waving hello', file: 'hello' },
        audio: {
          normal: 'audio/words/hello.mp3',
          slow: 'audio/words/hello_slow.mp3',
        },
        confusables: ['missing_word'],
        level: 1,
      },
    ];

    const result = validateContentBundle({ topics, words, minWords: 1 });

    expect(result.valid).toBe(false);
    expect(result.errors.some((err) => err.includes('topics.json'))).toBe(true);
    expect(result.errors.some((err) => err.includes('words.json'))).toBe(true);
  });

  it('validates sentences.json cross-references when provided', () => {
    const topics = loadTopics();
    const words = loadWords();

    const okResult = validateContentBundle({
      topics,
      words,
      sentences: [
        {
          id: 'p_t05_whats_this',
          topic: 't05',
          pattern: "What's this? -> It's a ___.",
          lines: [
            {
              id: 's_t05_1',
              en: "It's a pen.",
              vi: 'Đó là cái bút.',
              slots: { pen: 'word:pen' },
            },
          ],
        },
      ],
    });
    expect(okResult.valid).toBe(true);

    const badResult = validateContentBundle({
      topics,
      words,
      sentences: [
        {
          id: 'p_t05_bad',
          topic: 't99',
          pattern: 'Bad',
          lines: [
            {
              id: 's_bad_1',
              en: 'Bad',
              vi: 'Lỗi',
              slots: { x: 'word:nonexistent_word' },
            },
          ],
        },
      ],
    });
    expect(badResult.valid).toBe(false);
    expect(badResult.errors.some((err) => err.includes('unknown topic "t99"'))).toBe(true);
    expect(badResult.errors.some((err) => err.includes('unknown word "nonexistent_word"'))).toBe(
      true,
    );
  });

  it('validates videos.json rules (start<end, no overlap, youtubeId 11 chars or null, embeddable=true when id set)', () => {
    const topics = loadTopics();
    const words = loadWords();

    const okResult = validateContentBundle({
      topics,
      words,
      videos: [
        {
          id: 'v_t01_ok',
          youtubeId: 'tVlcKp3bWH8',
          channel: 'Super Simple Songs',
          title: 'Hello!',
          topic: 't01',
          level: 1,
          embeddable: true,
          checkedAt: '2026-12-06',
          segments: [
            {
              id: 's1',
              start: 6.9,
              end: 9.9,
              text: 'Hello, hello, hello!',
              vi: 'Xin chào!',
              viSource: 'caption',
              role: null,
            },
            {
              id: 's2',
              start: 9.9,
              end: 11.3,
              text: 'How are you?',
              vi: 'Bạn khỏe không?',
              viSource: 'machine',
              role: null,
            },
          ],
          dubRole: null,
          keywords: ['hello', 'how are you'],
        },
        {
          id: 'v_t02_todo',
          youtubeId: null,
          channel: 'Numberblocks',
          title: 'TODO Counting',
          topic: 't02',
          level: 2,
          embeddable: false,
          checkedAt: null,
          segments: [],
          dubRole: null,
          keywords: ['one', 'two'],
        },
      ],
    });
    expect(okResult.valid).toBe(true);
    expect(okResult.summary.videosCount).toBe(2);

    const badResult = validateContentBundle({
      topics,
      words,
      videos: [
        {
          id: 'v_t01_bad',
          youtubeId: 'tVlcKp3bWH8',
          channel: 'Super Simple Songs',
          title: 'Bad video',
          topic: 't99',
          level: 1,
          embeddable: false,
          checkedAt: '2026-12-06',
          segments: [
            { id: 's1', start: 5.0, end: 5.0, text: 'Zero length', role: null },
            { id: 's2', start: 2.0, end: 6.0, text: 'First', role: null },
            { id: 's3', start: 4.5, end: 8.0, text: 'Overlaps s2', role: null },
          ],
          dubRole: null,
          keywords: [],
        },
      ],
    });

    expect(badResult.valid).toBe(false);
    expect(badResult.errors.some((e) => e.includes('unknown topic "t99"'))).toBe(true);
    expect(badResult.errors.some((e) => e.includes('embeddable must be true'))).toBe(true);
    expect(badResult.errors.some((e) => e.includes('must satisfy start < end'))).toBe(true);
    expect(badResult.errors.some((e) => e.includes('overlap'))).toBe(true);
  });
});

describe('docs/06 extended schemas', () => {
  it('validates Dialog, Story, IOE, Video, and ShowAndTell samples', () => {
    expect(
      DialogSchema.safeParse({
        id: 'd_t05_borrow',
        topic: 't05',
        title: 'Can I borrow your eraser?',
        characters: [
          { id: 'minh', name: 'Minh', voice: 'boy' },
          { id: 'lily', name: 'Lily', voice: 'girl' },
        ],
        scene: 'img/dialogs/d_t05_borrow.webp',
        lines: [
          {
            id: 'l1',
            by: 'minh',
            en: 'Lily, can I borrow your eraser?',
            vi: 'Lily ơi, cho mình mượn cục tẩy nhé?',
            audio: 'audio/dialogs/d_t05_borrow_l1.mp3',
          },
          {
            id: 'l2',
            by: 'lily',
            en: 'Sure. Here you are.',
            vi: 'Được chứ. Của bạn đây.',
          },
        ],
        choose: [
          {
            after: 'l1',
            options: ['Sure. Here you are.', "I'm six."],
            answer: 0,
          },
        ],
      }).success,
    ).toBe(true);

    expect(
      StorySchema.safeParse({
        id: 'st_t10_hungry_cat',
        topic: 't10',
        title: 'The Hungry Cat',
        knownWordRatio: 0.93,
        pages: [
          {
            n: 1,
            image: 'img/stories/st_t10_hungry_cat/1.webp',
            text: 'This is Tom. Tom is a cat.',
            words: ['this', 'cat'],
            audio: 'audio/stories/st_t10_hungry_cat_1.mp3',
            timings: [
              [0, 0.4],
              [0.4, 0.7],
            ],
          },
        ],
        quiz: [
          {
            q: 'Who is hungry?',
            qVi: 'Ai bị đói?',
            type: 'who',
            options: ['img:cat', 'img:dog'],
            answer: 0,
          },
        ],
        pictureMap: { slots: ['beginning', 'end'], pages: [1, 2] },
        mindMap: {
          center: { label: 'Tom', image: 'img/words/cat.webp' },
          branches: [{ key: 'who', label: 'Who?', items: ['a cat'] }],
        },
        retell: { level1: ['Tom is a ___.'], level2: ['cat'] },
      }).success,
    ).toBe(true);

    expect(
      IoeQuestionSchema.safeParse({
        id: 'q06_0123',
        type: 'Q6',
        topic: 't13',
        level: 2,
        skill: 'grammar:a_an',
        stem: 'I have ___ orange.',
        image: 'img/words/orange.webp',
        audio: null,
        options: ['a', 'an', 'the', 'two'],
        answer: 1,
        explainVi: "Trước nguyên âm dùng 'an'.",
      }).success,
    ).toBe(true);

    expect(
      IoeExamConfigSchema.safeParse({
        level1: {
          questionCount: 10,
          durationSec: 600,
          typeWeights: { Q1: 0.4, Q6: 0.6 },
        },
      }).success,
    ).toBe(true);

    expect(
      VideoItemSchema.safeParse({
        id: 'v_t12_broccoli',
        youtubeId: 'frN3nvhIHUk',
        channel: 'Super Simple Songs',
        title: 'Do You Like Broccoli Ice Cream?',
        topic: 't12',
        level: 1,
        embeddable: true,
        checkedAt: '2026-12-06',
        segments: [
          {
            id: 'g1',
            start: 12.4,
            end: 15.1,
            text: 'Do you like broccoli ice cream?',
            vi: 'Bạn có thích kem bông cải không?',
            viSource: 'machine',
            role: null,
          },
        ],
        dubRole: null,
        keywords: ['like', 'ice cream'],
      }).success,
    ).toBe(true);

    expect(
      VideoItemSchema.safeParse({
        id: 'v_t01_null_id',
        youtubeId: null,
        channel: 'Super Simple Songs',
        title: 'Placeholder Video',
        topic: 't01',
        level: 1,
        embeddable: false,
        checkedAt: null,
        segments: [],
        dubRole: null,
        keywords: ['hello'],
      }).success,
    ).toBe(true);

    expect(
      VideoItemSchema.safeParse({
        id: 'v_t01_bad_id',
        youtubeId: 'short',
        channel: 'Super Simple Songs',
        title: 'Bad ID',
        topic: 't01',
        level: 1,
        embeddable: true,
        checkedAt: '2026-12-06',
        segments: [],
        dubRole: null,
        keywords: [],
      }).success,
    ).toBe(false);

    expect(
      VideoItemSchema.safeParse({
        id: 'v_t01_bad_visource',
        youtubeId: 'frN3nvhIHUk',
        channel: 'Super Simple Songs',
        title: 'Bad viSource',
        topic: 't01',
        level: 1,
        embeddable: true,
        checkedAt: '2026-12-06',
        segments: [
          {
            id: 'g1',
            start: 1,
            end: 3,
            text: 'Hello!',
            vi: 'Xin chào!',
            viSource: 'manual',
            role: null,
          },
        ],
        dubRole: null,
        keywords: [],
      }).success,
    ).toBe(false);

    expect(
      ShowAndTellTopicSchema.safeParse({
        id: 'sat_my_pet',
        topic: 't10',
        title: 'My pet',
        frame: {
          open: 'Hello everyone! My name is {name}.',
          intro: "Today I'll show you my {thing}.",
          close: 'Thank you for listening! Bye-bye!',
        },
        level1: [
          {
            template: "It's a {animal}.",
            choices: { animal: ['dog', 'cat'] },
          },
        ],
      }).success,
    ).toBe(true);
  });
});
