import { describe, expect, it } from 'vitest';
import type {
  IoeResultRecord,
  MissionRecord,
  MistakeRecord,
  PetSnapshot,
  ProfileRecord,
  RewardRecord,
  SessionRecord,
  WordProgressRecord,
} from '../db/types';
import {
  mergeDatasets,
  mergeIoeResultsList,
  mergeMission,
  mergeMistake,
  mergePet,
  mergeProfile,
  mergeRewardsList,
  mergeSessionsList,
  mergeVideo,
  mergeWordProgress,
} from './merge';
import type { CloudDataset, CloudVideoRecord } from './types';

function makeProfile(overrides: Partial<ProfileRecord> = {}): ProfileRecord {
  return {
    id: 'p1',
    name: 'Minh',
    avatar: '/img/ui/avatar_kid.png',
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-01T08:00:00.000Z',
    settings: { dailyLimitMin: 20, voiceRate: 'normal' },
    ...overrides,
  };
}

function makeWord(overrides: Partial<WordProgressRecord> = {}): WordProgressRecord {
  return {
    profileId: 'p1',
    wordId: 'apple',
    box: 2,
    due: '2026-12-10',
    seen: 3,
    correct: 2,
    wrong: 1,
    lastLevel: 'L2',
    letterErrors: {},
    updatedAt: '2026-12-05T10:00:00.000Z',
    ...overrides,
  };
}

describe('cloud merge pure rules (docs/12 §4)', () => {
  it('merges profiles, settings, and pet by newer updatedAt, missing one side, equal timestamp, and soft delete', () => {
    const localOnly = makeProfile({ id: 'p_local' });
    expect(mergeProfile(localOnly, undefined)?.id).toBe('p_local');
    expect(mergeProfile(undefined, localOnly)?.id).toBe('p_local');
    expect(mergeProfile(undefined, undefined)).toBeUndefined();

    const older = makeProfile({
      name: 'Minh',
      settings: { dailyLimitMin: 15, voiceRate: 'normal' },
      pet: { growthPoints: 10, spentStars: 2, updatedAt: '2026-12-02T10:00:00.000Z' },
      updatedAt: '2026-12-02T10:00:00.000Z',
    });
    const newer = makeProfile({
      name: 'Bé Minh',
      settings: { dailyLimitMin: 30, voiceRate: 'slow' },
      pet: { growthPoints: 25, spentStars: 4, updatedAt: '2026-12-03T10:00:00.000Z' },
      updatedAt: '2026-12-03T10:00:00.000Z',
    });
    const mergedNewer = mergeProfile(older, newer);
    expect(mergedNewer?.name).toBe('Bé Minh');
    expect(mergedNewer?.settings).toEqual({ dailyLimitMin: 30, voiceRate: 'slow' });
    expect(mergedNewer?.pet?.growthPoints).toBe(25);

    // Equal updatedAt for pet picks higher growthPoints, then spentStars
    const petA: PetSnapshot = { growthPoints: 30, spentStars: 4, updatedAt: '2026-12-04T00:00:00.000Z' };
    const petB: PetSnapshot = { growthPoints: 45, spentStars: 6, updatedAt: '2026-12-04T00:00:00.000Z' };
    expect(mergePet(petA, petB)?.growthPoints).toBe(45);
    expect(mergePet({ ...petA, growthPoints: 45 }, petB)?.spentStars).toBe(6);

    // Soft delete wins when newer
    const softDeleted = makeProfile({
      updatedAt: '2026-12-05T12:00:00.000Z',
      deletedAt: '2026-12-05T12:00:00.000Z',
    });
    expect(mergeProfile(newer, softDeleted)?.deletedAt).toBe('2026-12-05T12:00:00.000Z');

    // Soft delete also wins over non-deleted on equal updatedAt (does not resurrect)
    const activeSameTime = makeProfile({ updatedAt: '2026-12-05T12:00:00.000Z' });
    expect(mergeProfile(activeSameTime, softDeleted)?.deletedAt).toBe('2026-12-05T12:00:00.000Z');

    // Re-created / updated after deletion overrides old tombstone
    const restoredLater = makeProfile({ updatedAt: '2026-12-06T09:00:00.000Z' });
    expect(mergeProfile(restoredLater, softDeleted)?.deletedAt).toBeUndefined();
  });

  it('merges wordProgress by higher seen, then later due when seen is equal, and handles missing one side', () => {
    const w = makeWord();
    expect(mergeWordProgress(w, undefined)?.wordId).toBe('apple');
    expect(mergeWordProgress(undefined, w)?.wordId).toBe('apple');

    // Higher seen wins even if due is earlier
    const higherSeen = makeWord({ seen: 5, due: '2026-12-08', box: 3 });
    const lowerSeenLaterDue = makeWord({ seen: 3, due: '2026-12-20', box: 4 });
    expect(mergeWordProgress(lowerSeenLaterDue, higherSeen)?.seen).toBe(5);
    expect(mergeWordProgress(higherSeen, lowerSeenLaterDue)?.box).toBe(3);

    // Equal seen -> later due wins
    const earlierDue = makeWord({ seen: 4, due: '2026-12-07', box: 2 });
    const laterDue = makeWord({ seen: 4, due: '2026-12-15', box: 4 });
    expect(mergeWordProgress(earlierDue, laterDue)?.due).toBe('2026-12-15');
    expect(mergeWordProgress(laterDue, earlierDue)?.box).toBe(4);

    // Equal seen & equal due -> newer updatedAt, then higher correct
    const olderSame = makeWord({
      seen: 4,
      due: '2026-12-10',
      correct: 2,
      updatedAt: '2026-12-05T08:00:00.000Z',
    });
    const newerSame = makeWord({
      seen: 4,
      due: '2026-12-10',
      correct: 3,
      updatedAt: '2026-12-05T09:00:00.000Z',
    });
    expect(mergeWordProgress(olderSame, newerSame)?.correct).toBe(3);
  });

  it('unions sessions, rewards, and ioeResults by id without losing records on either side', () => {
    const s1: SessionRecord = {
      id: 'sess_1',
      profileId: 'p1',
      type: 'practice',
      topicId: 't01',
      startedAt: '2026-12-05T08:00:00.000Z',
      endedAt: null,
      stars: 0,
      items: [],
    };
    const s1Finished: SessionRecord = {
      ...s1,
      endedAt: '2026-12-05T08:04:00.000Z',
      stars: 3,
    };
    const s2: SessionRecord = {
      id: 'sess_2',
      profileId: 'p1',
      type: 'flashcard',
      topicId: 't02',
      startedAt: '2026-12-06T08:00:00.000Z',
      endedAt: '2026-12-06T08:03:00.000Z',
      stars: 2,
      items: [],
    };
    const mergedSessions = mergeSessionsList([s1], [s1Finished, s2]);
    expect(mergedSessions).toHaveLength(2);
    expect(mergedSessions.find((s) => s.id === 'sess_1')?.stars).toBe(3);

    const r1: RewardRecord = { profileId: 'p1', stickerId: 't01', earnedAt: '2026-12-04T08:00:00.000Z' };
    const r1Later: RewardRecord = { profileId: 'p1', stickerId: 't01', earnedAt: '2026-12-05T08:00:00.000Z' };
    const r2: RewardRecord = { profileId: 'p1', stickerId: 't02', earnedAt: '2026-12-06T08:00:00.000Z' };
    const mergedRewards = mergeRewardsList([r1Later], [r1, r2]);
    expect(mergedRewards).toHaveLength(2);
    expect(mergedRewards.find((r) => r.stickerId === 't01')?.earnedAt).toBe('2026-12-04T08:00:00.000Z');

    const ioe1: IoeResultRecord = {
      id: 'ioe_1',
      profileId: 'p1',
      examId: 'lv1',
      score: 80,
      byType: { Q1: [4, 5] },
      durationSec: 120,
      completedAt: '2026-12-04T10:00:00.000Z',
    };
    const ioe2: IoeResultRecord = {
      id: 'ioe_2',
      profileId: 'p1',
      examId: 'lv1',
      score: 95,
      byType: { Q1: [5, 5] },
      durationSec: 110,
      completedAt: '2026-12-05T10:00:00.000Z',
    };
    expect(mergeIoeResultsList([ioe1], [ioe2])).toHaveLength(2);
  });

  it('merges mistakes by higher count, and tie-breaks equal count cleanly', () => {
    const mLow: MistakeRecord = {
      profileId: 'p1',
      questionKey: 'q06_1',
      firstWrongAt: '2026-12-01T10:00:00.000Z',
      nextAsk: '2026-12-02',
      count: 1,
    };
    const mHigh: MistakeRecord = {
      profileId: 'p1',
      questionKey: 'q06_1',
      firstWrongAt: '2026-12-02T10:00:00.000Z',
      nextAsk: '2026-12-05',
      count: 3,
    };
    expect(mergeMistake(mLow, undefined)?.count).toBe(1);
    expect(mergeMistake(undefined, mHigh)?.count).toBe(3);

    const merged = mergeMistake(mLow, mHigh);
    expect(merged?.count).toBe(3);
    expect(merged?.firstWrongAt).toBe('2026-12-01T10:00:00.000Z');

    // Equal count -> later nextAsk wins
    const mTie = mergeMistake(
      { ...mHigh, nextAsk: '2026-12-04' },
      { ...mHigh, nextAsk: '2026-12-08' },
    );
    expect(mTie?.nextAsk).toBe('2026-12-08');
  });

  it('merges missions so true always wins for doneByChild and confirmedByParent', () => {
    const childDone: MissionRecord = {
      profileId: 'p1',
      date: '2026-12-06',
      missionId: 'm_1',
      doneByChild: true,
      confirmedByParent: false,
      updatedAt: '2026-12-06T08:00:00.000Z',
    };
    const parentConfirmed: MissionRecord = {
      profileId: 'p1',
      date: '2026-12-06',
      missionId: 'm_1',
      doneByChild: false,
      confirmedByParent: true,
      updatedAt: '2026-12-06T07:00:00.000Z',
    };
    const merged = mergeMission(childDone, parentConfirmed);
    expect(merged?.doneByChild).toBe(true);
    expect(merged?.confirmedByParent).toBe(true);
    expect(merged?.updatedAt).toBe('2026-12-06T08:00:00.000Z');
  });

  it('merges custom videos with updatedAt and soft delete, and filters soft-deleted profile data in mergeDatasets', () => {
    const vOld: CloudVideoRecord = {
      id: 'v_custom_1',
      youtubeId: 'abc12345678',
      channel: 'Mom',
      title: 'Old Title',
      topic: 't01',
      level: 1,
      embeddable: true,
      checkedAt: '2026-12-01',
      segments: [],
      dubRole: null,
      keywords: [],
      updatedAt: '2026-12-01T10:00:00.000Z',
    };
    const vDeleted: CloudVideoRecord = {
      ...vOld,
      updatedAt: '2026-12-05T10:00:00.000Z',
      deletedAt: '2026-12-05T10:00:00.000Z',
    };
    expect(mergeVideo(vOld, vDeleted)?.deletedAt).toBe('2026-12-05T10:00:00.000Z');

    const local: CloudDataset = {
      profiles: [makeProfile({ id: 'p_del', deletedAt: '2026-12-05T12:00:00.000Z', updatedAt: '2026-12-05T12:00:00.000Z' })],
      wordProgress: [makeWord({ profileId: 'p_del' })],
      sessions: [],
      rewards: [],
      ioeResults: [],
      mistakes: [],
      missions: [],
      petsByProfile: { p_del: { growthPoints: 10, spentStars: 1 } },
      videos: [vOld],
    };
    const remote: CloudDataset = {
      profiles: [makeProfile({ id: 'p_del', updatedAt: '2026-12-04T12:00:00.000Z' })],
      wordProgress: [makeWord({ profileId: 'p_del', seen: 10 })],
      sessions: [],
      rewards: [],
      ioeResults: [],
      mistakes: [],
      missions: [],
      petsByProfile: {},
      videos: [vDeleted],
    };

    const combined = mergeDatasets(local, remote);
    expect(combined.profiles[0].deletedAt).toBe('2026-12-05T12:00:00.000Z');
    expect(combined.wordProgress).toEqual([]);
    expect(combined.petsByProfile.p_del).toBeUndefined();
    expect(combined.videos[0].deletedAt).toBe('2026-12-05T10:00:00.000Z');
  });
});
