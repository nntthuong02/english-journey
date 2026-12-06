import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearAllDatabaseData,
  db,
  profilesRepo,
  progressRepo,
  rewardsRepo,
  sessionsRepo,
} from '../db';
import { resolveHowlerRate, resolveTtsRate, TTS_RATE_NORMAL, TTS_RATE_SLOW } from '../audio';
import {
  completeStudySession,
  recordWordSrsFlashcard,
  recordWordSrsPractice,
  resolveProfileVoiceRate,
} from './studySessionHelpers';

describe('studySessionHelpers', () => {
  beforeEach(async () => {
    await clearAllDatabaseData(db);
  });

  it('resolves profile voiceRate setting', async () => {
    const normalProfile = await profilesRepo.create({
      id: 'p_norm',
      name: 'Bin',
      avatar: '/img/ui/avatar_kid.png',
    });
    const slowProfile = await profilesRepo.create({
      id: 'p_slow',
      name: 'Na',
      avatar: '/img/mascot/turtle_hat.png',
      settings: { voiceRate: 'slow', dailyLimitMin: 15 },
    });

    expect(resolveProfileVoiceRate(null)).toBe('normal');
    expect(resolveProfileVoiceRate(normalProfile)).toBe('normal');
    expect(resolveProfileVoiceRate(slowProfile)).toBe('slow');
    expect(TTS_RATE_NORMAL).toBe(0.85);
    expect(TTS_RATE_SLOW).toBe(0.5);
    expect(resolveTtsRate(resolveProfileVoiceRate(normalProfile))).toBe(0.85);
    expect(resolveTtsRate(resolveProfileVoiceRate(slowProfile))).toBe(0.5);
    expect(resolveHowlerRate(resolveProfileVoiceRate(slowProfile), '/audio/dialogs/d1.mp3')).toBe(0.5);
  });

  it('persists Leitner flashcard intro, recall promotion/reset, and session + sticker rewards', async () => {
    const profile = await profilesRepo.create({
      id: 'p_srs',
      name: 'Minh',
      avatar: '/img/ui/avatar_kid.png',
    });

    const intro = await recordWordSrsFlashcard(profile.id, 'pen', '2026-12-05');
    expect(intro.box).toBe(1);
    expect(intro.due).toBe('2026-12-06');
    expect(intro.seen).toBe(1);

    // L1 keeps box 1
    const afterL1 = await recordWordSrsPractice(profile.id, 'pen', 'L1', true, [], '2026-12-05');
    expect(afterL1.box).toBe(1);
    expect(afterL1.correct).toBe(1);

    // L2 correct promotes to box 2 (due +3 days)
    const afterL2 = await recordWordSrsPractice(profile.id, 'pen', 'L2', true, [], '2026-12-05');
    expect(afterL2.box).toBe(2);
    expect(afterL2.due).toBe('2026-12-08');

    // L3 wrong resets to box 1 and records letterErrors
    const afterWrong = await recordWordSrsPractice(
      profile.id,
      'pen',
      'L3',
      false,
      ['e>a'],
      '2026-12-05',
    );
    expect(afterWrong.box).toBe(1);
    expect(afterWrong.wrong).toBe(1);
    expect(afterWrong.letterErrors).toEqual({ 'e>a': 1 });

    const savedProgress = await progressRepo.get(profile.id, 'pen');
    expect(savedProgress?.box).toBe(1);
    expect(savedProgress?.letterErrors).toEqual({ 'e>a': 1 });

    const doneRes = await completeStudySession({
      profileId: profile.id,
      type: 'match',
      topicId: 't05',
      startedAt: '2026-12-05T10:00:00Z',
      items: [
        { wordId: 'pen', level: 'L5', correct: true },
        { wordId: 'book', level: 'L5', correct: true },
      ],
      grantSticker: true,
    });
    expect(doneRes.stars).toBe(3);
    expect(doneRes.isNewSticker).toBe(true);
    expect(await rewardsRepo.has(profile.id, 't05')).toBe(true);
    expect(await sessionsRepo.listByProfile(profile.id)).toHaveLength(1);
  });
});
