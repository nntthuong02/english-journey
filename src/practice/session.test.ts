import { describe, expect, it } from 'vitest';
import type { Word } from '../content/types';
import type { WordProgressRecord } from '../db/types';
import { buildPracticeSession, pickLevelForWord, summarizeSession } from './session';
import { isBoxEligibleForMatch } from './types';

function makeWord(
  id: string,
  topic = 't05',
  imageKind: 'object' | 'scene' | 'none' = 'object',
): Word {
  return {
    id,
    word: id.replace(/_/g, ' '),
    topic,
    pack: 'core',
    pos: 'noun',
    ipa: '/test/',
    syllables: [id],
    phonicsFocus: ['a'],
    vi: id,
    example: { id: `ex_${id}`, en: `See ${id}.`, vi: 'Xem.' },
    image: {
      kind: imageKind,
      hint: imageKind === 'none' ? '' : 'hint',
      file: imageKind === 'none' ? null : id,
    },
    audio: { normal: `audio/words/${id}.mp3`, slow: `audio/words/${id}_slow.mp3` },
    confusables: [],
    level: 1,
  };
}

function makeProgress(
  wordId: string,
  box: 1 | 2 | 3 | 4 | 5,
  due: string,
  lastLevel: 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6' | 'L7' = 'L2',
): WordProgressRecord {
  return {
    profileId: 'p1',
    wordId,
    box,
    due,
    seen: 2,
    correct: 1,
    wrong: 0,
    lastLevel,
    letterErrors: {},
  };
}

describe('Practice session builder (docs/07 §3.1-3.2)', () => {
  const topicWords = [
    makeWord('pen', 't05'),
    makeWord('pencil', 't05'),
    makeWord('ruler', 't05'),
    makeWord('eraser', 't05'),
  ];

  const reviewWords = Array.from({ length: 12 }, (_, idx) => makeWord(`rev_${idx + 1}`, 't03'));
  const noImageWord = makeWord('hello_text', 't01', 'none');
  const allWords = [...topicWords, ...reviewWords, noImageWord];

  it('picks allowed levels per box, avoids image levels for image-less words, and varies lastLevel', () => {
    expect(['L1', 'L2', 'L5']).toContain(pickLevelForWord(topicWords[0], undefined, 1));
    expect(['L2', 'L3', 'L6']).toContain(
      pickLevelForWord(topicWords[0], makeProgress('pen', 2, '2026-12-05'), 1),
    );
    expect(['L3', 'L4']).toContain(
      pickLevelForWord(topicWords[0], makeProgress('pen', 3, '2026-12-05'), 1),
    );
    expect(['L4', 'L7']).toContain(
      pickLevelForWord(topicWords[0], makeProgress('pen', 5, '2026-12-05'), 1),
    );

    // Box 1 word without image cannot use L1 or L5 -> must pick L2
    expect(pickLevelForWord(noImageWord, makeProgress('hello_text', 1, '2026-12-05'), 1)).toBe(
      'L2',
    );
    // Even if override asks for L1 only on image-less word, safely falls back to L2
    expect(pickLevelForWord(noImageWord, undefined, 1, ['L1'])).toBe('L2');

    // Box 3 has L3 and L4; if lastLevel was L3, varies to L4
    expect(pickLevelForWord(topicWords[0], makeProgress('pen', 3, '2026-12-05', 'L3'), 99)).toBe(
      'L4',
    );
  });

  it('mixes up to 10 due review words (lowest box first) into topic sessions deterministically', () => {
    const progressRecords: WordProgressRecord[] = [
      // 12 due words with varying boxes; future word should be excluded
      makeProgress('rev_1', 4, '2026-12-01'),
      makeProgress('rev_2', 1, '2026-12-05'),
      makeProgress('rev_3', 2, '2026-12-04'),
      makeProgress('rev_4', 1, '2026-12-02'),
      makeProgress('rev_5', 3, '2026-12-03'),
      makeProgress('rev_6', 5, '2026-12-01'),
      makeProgress('rev_7', 2, '2026-12-05'),
      makeProgress('rev_8', 3, '2026-12-05'),
      makeProgress('rev_9', 1, '2026-12-04'),
      makeProgress('rev_10', 4, '2026-12-02'),
      makeProgress('rev_11', 5, '2026-12-05'), // 11th -> dropped (box 5)
      makeProgress('rev_12', 1, '2026-12-10'), // future -> not due
    ];

    const sessionA = buildPracticeSession({
      mode: 'topic',
      topicId: 't05',
      topicWords,
      allWords,
      progressRecords,
      today: '2026-12-05',
      seed: 'deterministic-seed',
    });
    const sessionB = buildPracticeSession({
      mode: 'topic',
      topicId: 't05',
      topicWords,
      allWords,
      progressRecords,
      today: '2026-12-05',
      seed: 'deterministic-seed',
    });

    expect(sessionA).toEqual(sessionB);
    expect(sessionA.isEmpty).toBe(false);
    expect(sessionA.newWordIds).toEqual(['pen', 'pencil', 'ruler', 'eraser']);
    expect(sessionA.reviewWordIds).toHaveLength(10);
    expect(sessionA.reviewWordIds).not.toContain('rev_11');
    expect(sessionA.reviewWordIds).not.toContain('rev_12');
    expect(sessionA.reviewWordIds.slice(0, 3)).toEqual(['rev_4', 'rev_9', 'rev_2']);
  });

  it('builds review-only session (S07) and handles empty due queue gracefully', () => {
    const emptySession = buildPracticeSession({
      mode: 'review',
      allWords,
      progressRecords: [makeProgress('rev_1', 2, '2026-12-20')],
      today: '2026-12-05',
      seed: 1,
    });
    expect(emptySession.isEmpty).toBe(true);
    expect(emptySession.entries).toEqual([]);

    const reviewSession = buildPracticeSession({
      mode: 'review',
      allWords,
      progressRecords: [
        makeProgress('rev_1', 1, '2026-12-05'),
        makeProgress('rev_2', 2, '2026-12-04'),
      ],
      today: '2026-12-05',
      seed: 10,
      allowedLevelsOverride: ['L5'],
    });
    expect(reviewSession.isEmpty).toBe(false);
    expect(reviewSession.entries.some((e) => e.exercise.kind === 'L5')).toBe(true);
  });

  it('falls back safely from L5/L6 match if pool has fewer than 2 image words', () => {
    const onlyTextWords = [noImageWord];
    const session = buildPracticeSession({
      mode: 'topic',
      topicWords: onlyTextWords,
      allWords: onlyTextWords,
      progressRecords: [],
      today: '2026-12-05',
      seed: 1,
      allowedLevelsOverride: ['L5'],
    });
    expect(session.entries).toHaveLength(1);
    expect(session.entries[0].level).toBe('L2');

    const singleImgOnly = [makeWord('pen', 't05')];
    const l6Fallback = buildPracticeSession({
      mode: 'topic',
      topicWords: singleImgOnly,
      allWords: singleImgOnly,
      progressRecords: [makeProgress('pen', 2, '2026-12-05')],
      today: '2026-12-05',
      seed: 1,
      allowedLevelsOverride: ['L6'],
    });
    expect(l6Fallback.entries[0].level).toBe('L3');
  });

  it('fills L5/L6 match rounds with companions from session/topic/global pools and checks box match eligibility', () => {
    const singleTopicWord = [topicWords[0]];
    const session = buildPracticeSession({
      mode: 'topic',
      topicWords: singleTopicWord,
      allWords,
      progressRecords: [makeProgress('pen', 2, '2026-12-05')],
      today: '2026-12-05',
      seed: 1,
      allowedLevelsOverride: ['L6'],
    });
    expect(session.entries).toHaveLength(1);
    expect(session.entries[0].exercise.kind).toBe('L6');
    expect(session.entries[0].wordIds.length).toBeGreaterThanOrEqual(2);

    const crossTopicSession = buildPracticeSession({
      mode: 'topic',
      topicWords: [makeWord('alone', 't99')],
      allWords: [makeWord('alone', 't99'), ...reviewWords.slice(0, 2)],
      progressRecords: [],
      today: '2026-12-05',
      seed: 2,
      allowedLevelsOverride: ['L5'],
    });
    expect(crossTopicSession.entries[0].exercise.kind).toBe('L5');
    expect(crossTopicSession.entries[0].wordIds).toHaveLength(2);

    expect(isBoxEligibleForMatch(undefined)).toBe(true);
    expect(isBoxEligibleForMatch(1)).toBe(true);
    expect(isBoxEligibleForMatch(2)).toBe(true);
    expect(isBoxEligibleForMatch(3)).toBe(false);
  });

  it('summarizes session accuracy into encouraging 1-3 stars', () => {
    expect(summarizeSession([])).toEqual({
      totalItems: 0,
      correctCount: 0,
      accuracy: 1,
      stars: 3,
    });
    expect(
      summarizeSession([
        { correct: true },
        { correct: true },
        { correct: true },
        { correct: true },
        { correct: false },
      ]).stars,
    ).toBe(2);
    expect(summarizeSession([{ correct: false }, { correct: false }]).stars).toBe(1);
  });
});
