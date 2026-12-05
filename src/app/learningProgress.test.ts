import { describe, expect, it } from 'vitest';
import type { Topic, Word } from '../content/types';
import type { SessionRecord, WordProgressRecord } from '../db/types';
import {
  computeMapProgress,
  computeTopicStations,
  getAvailableIslandArtSrc,
} from './learningProgress';

const SAMPLE_TOPICS: Topic[] = [
  {
    id: 't01',
    order: 1,
    title: 'Greetings & me',
    titleVi: 'Chào hỏi và bản thân',
    color: '#FFB45C',
    island: 'img/islands/t01.webp',
    pack: 'core',
  },
  {
    id: 't02',
    order: 2,
    title: 'Numbers 1–20',
    titleVi: 'Số đếm 1–20',
    color: '#F7D36B',
    island: 'img/islands/t02.webp',
    pack: 'core',
  },
  {
    id: 't09',
    order: 9,
    title: 'Toys',
    titleVi: 'Đồ chơi',
    color: '#EDB36B',
    island: 'img/islands/t09.webp',
    pack: 'core',
  },
];

function makeWord(id: string, topic: string): Word {
  return {
    id,
    word: id,
    topic,
    pack: 'core',
    pos: 'noun',
    ipa: '/test/',
    syllables: [id],
    phonicsFocus: ['a'],
    vi: id,
    example: { id: `s_${id}`, en: `This is ${id}.`, vi: `Đây là ${id}.` },
    image: { kind: 'object', hint: id, file: id },
    audio: { normal: `audio/words/${id}.mp3`, slow: `audio/words/${id}_slow.mp3` },
    confusables: [],
    level: 1,
  };
}

describe('learningProgress', () => {
  it('resolves available island art for t01..t08 and null for t09+', () => {
    expect(getAvailableIslandArtSrc('t01')).toBe('/img/islands/t01.png');
    expect(getAvailableIslandArtSrc('t08')).toBe('/img/islands/t08.png');
    expect(getAvailableIslandArtSrc('t09')).toBeNull();
  });

  it('sets first incomplete topic as current and subsequent topics as open', () => {
    const words = [makeWord('hi', 't01'), makeWord('one', 't02'), makeWord('ball', 't09')];
    const summary = computeMapProgress(SAMPLE_TOPICS, words, [], [], '2026-12-05');

    expect(summary.islands.map((i) => i.state)).toEqual(['current', 'open', 'open']);
    expect(summary.currentIsland?.topic.id).toBe('t01');
    expect(summary.totalStars).toBe(0);
    expect(summary.totalDueReviews).toBe(0);
  });

  it('marks completed topic as done or review-badge when words are due', () => {
    const words = [makeWord('hi', 't01'), makeWord('one', 't02'), makeWord('ball', 't09')];
    const progress: WordProgressRecord[] = [
      {
        profileId: 'p1',
        wordId: 'hi',
        box: 1,
        due: '2026-12-05',
        seen: 1,
        correct: 1,
        wrong: 0,
        lastLevel: 'L1',
        letterErrors: {},
      },
    ];
    const sessions: SessionRecord[] = [
      {
        id: 'sess_1',
        profileId: 'p1',
        type: 'flashcard',
        topicId: 't01',
        startedAt: '2026-12-04T08:00:00Z',
        endedAt: '2026-12-04T08:05:00Z',
        stars: 3,
        items: [],
      },
    ];

    const summary = computeMapProgress(SAMPLE_TOPICS, words, progress, sessions, '2026-12-05');
    expect(summary.islands[0].state).toBe('review-badge');
    expect(summary.islands[0].reviewCount).toBe(1);
    expect(summary.islands[1].state).toBe('current');
    expect(summary.islands[2].state).toBe('open');
    expect(summary.totalStars).toBe(3);
    expect(summary.totalDueReviews).toBe(1);
  });

  it('computes 6 stations sequentially with done -> today -> open', () => {
    const topicWords = [makeWord('pen', 't05')];
    const sessions: SessionRecord[] = [
      {
        id: 'sess_fc',
        profileId: 'p1',
        type: 'flashcard',
        topicId: 't05',
        startedAt: '2026-12-05T08:00:00Z',
        endedAt: '2026-12-05T08:05:00Z',
        stars: 2,
        items: [],
      },
    ];

    const result = computeTopicStations('t05', sessions, [], topicWords);
    expect(result.completedCount).toBe(1);
    expect(result.stations.map((s) => s.state)).toEqual([
      'done',
      'today',
      'open',
      'open',
      'open',
      'open',
    ]);
    expect(result.todayStation.id).toBe('listen');
  });

  it('unlocks Story time after Match and links to the topic story, then unlocks Review', () => {
    const topicWords = [makeWord('pen', 't05')];
    const matchDoneSessions: SessionRecord[] = [
      {
        id: 'sess_fc',
        profileId: 'p1',
        type: 'flashcard',
        topicId: 't05',
        startedAt: '2026-12-05T08:00:00Z',
        endedAt: '2026-12-05T08:05:00Z',
        stars: 1,
        items: [],
      },
      {
        id: 'sess_l1',
        profileId: 'p1',
        type: 'practice',
        topicId: 't05',
        startedAt: '2026-12-05T08:06:00Z',
        endedAt: '2026-12-05T08:07:00Z',
        stars: 1,
        items: [{ wordId: 'pen', level: 'L1', correct: true }],
      },
      {
        id: 'sess_l2',
        profileId: 'p1',
        type: 'practice',
        topicId: 't05',
        startedAt: '2026-12-05T08:08:00Z',
        endedAt: '2026-12-05T08:09:00Z',
        stars: 1,
        items: [{ wordId: 'pen', level: 'L2', correct: true }],
      },
      {
        id: 'sess_match',
        profileId: 'p1',
        type: 'match',
        topicId: 't05',
        startedAt: '2026-12-05T08:10:00Z',
        endedAt: '2026-12-05T08:11:00Z',
        stars: 2,
        items: [{ wordId: 'pen', level: 'L5', correct: true }],
      },
    ];

    const storyTurn = computeTopicStations('t05', matchDoneSessions, [], topicWords, {
      storyId: 'st_t05_lost_pencil',
    });
    expect(storyTurn.todayStation.id).toBe('story');
    expect(storyTurn.todayStation.to).toBe('/story/st_t05_lost_pencil');
    expect(storyTurn.stations.find((s) => s.id === 'story')?.state).toBe('today');

    const reviewTurn = computeTopicStations(
      't05',
      [
        ...matchDoneSessions,
        {
          id: 'sess_story',
          profileId: 'p1',
          type: 'story',
          topicId: 't05',
          startedAt: '2026-12-05T08:12:00Z',
          endedAt: '2026-12-05T08:15:00Z',
          stars: 3,
          items: [],
        },
      ],
      [],
      topicWords,
      { storyId: 'st_t05_lost_pencil' },
    );
    expect(reviewTurn.completedCount).toBe(5);
    expect(reviewTurn.todayStation.id).toBe('review');
  });
});
