import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockState = vi.hoisted(() => ({
  configured: true,
  online: true,
  authCallback: null as ((user: {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
  } | null) => void) | null,
  batchCommitCount: 0,
  shouldThrowOnCommit: false,
}));

vi.mock('./firebase', () => ({
  isFirebaseConfigured: () => mockState.configured,
  readFirebaseConfig: () =>
    mockState.configured
      ? { apiKey: 'k', authDomain: 'a', projectId: 'p', appId: 'id' }
      : null,
  getFirebaseClient: vi.fn(async () =>
    mockState.configured ? { app: {}, auth: {}, db: {} } : null,
  ),
  resetFirebaseClientForTests: vi.fn(),
}));

vi.mock('./auth', () => ({
  formatFirebaseErrorVi: (err: unknown) =>
    err instanceof Error ? err.message : 'Lỗi đồng bộ',
  signInWithGoogle: vi.fn(async () => ({
    uid: 'u_parent_1',
    email: 'parent@example.com',
    displayName: 'Ba Bin',
    photoURL: null,
  })),
  signOutCloud: vi.fn(async () => {}),
  subscribeAuthState: vi.fn(async (onChange) => {
    mockState.authCallback = onChange;
    return () => {
      mockState.authCallback = null;
    };
  }),
}));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn((_db, ...segments: string[]) => ({ path: segments.join('/') })),
  doc: vi.fn((_db, ...segments: string[]) => ({ path: segments.join('/') })),
  getDocs: vi.fn(async () => ({ docs: [] })),
  writeBatch: vi.fn(() => ({
    set: vi.fn(),
    delete: vi.fn(),
    commit: vi.fn(async () => {
      if (mockState.shouldThrowOnCommit) {
        throw new Error('network error');
      }
      mockState.batchCommitCount += 1;
    }),
  })),
}));

import {
  clearAllDatabaseData,
  db,
  ioeResultsRepo,
  missionsRepo,
  mistakesRepo,
  profilesRepo,
  progressRepo,
  rewardsRepo,
  sessionsRepo,
} from '../db';
import {
  SYNC_DEBOUNCE_MS,
  initCloudSync,
  resetCloudSyncForTests,
  signInParentGoogle,
  useCloudSyncStore,
} from './sync';

describe('cloud auto-sync debounce and offline queueing', () => {
  let cleanupSync: (() => void) | null = null;
  let originalOnLineDescriptor: PropertyDescriptor | undefined;

  beforeEach(async () => {
    mockState.configured = true;
    mockState.online = true;
    mockState.batchCommitCount = 0;
    mockState.shouldThrowOnCommit = false;
    window.localStorage.clear();
    window.sessionStorage.clear();
    originalOnLineDescriptor = Object.getOwnPropertyDescriptor(window.navigator, 'onLine');
    Object.defineProperty(window.navigator, 'onLine', {
      configurable: true,
      get: () => mockState.online,
    });
    await clearAllDatabaseData(db);
    resetCloudSyncForTests();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    cleanupSync?.();
    cleanupSync = null;
    if (originalOnLineDescriptor) {
      Object.defineProperty(window.navigator, 'onLine', originalOnLineDescriptor);
    }
    vi.useRealTimers();
  });

  it('batches lesson/sticker/IOE/mission completions with ~2s debounce and does NOT sync per answer', async () => {
    cleanupSync = initCloudSync();
    useCloudSyncStore.setState({
      configured: true,
      initialized: true,
      user: {
        uid: 'u_parent_1',
        email: 'parent@example.com',
        displayName: 'Ba Bin',
        photoURL: null,
      },
      status: 'idle',
      hasPendingChanges: false,
    });

    const profile = await profilesRepo.create({
      id: 'p_sync_1',
      name: 'Bin',
      avatar: '/img/ui/avatar_kid.png',
    });

    // Clear debounce triggered by profile creation by advancing timer
    vi.advanceTimersByTime(SYNC_DEBOUNCE_MS + 10);
    await vi.waitFor(() => {
      expect(mockState.batchCommitCount).toBe(1);
      expect(useCloudSyncStore.getState().hasPendingChanges).toBe(false);
    });
    mockState.batchCommitCount = 0;

    // Per-answer SRS / mistake writes MUST NOT schedule cloud sync
    await progressRepo.recordAttempt({
      profileId: profile.id,
      wordId: 'hello',
      box: 2,
      due: '2026-12-08',
      correct: true,
      level: 'L1',
    });
    await mistakesRepo.recordWrong(profile.id, 'ioe:static:q6_0001', '2026-12-07');
    vi.advanceTimersByTime(SYNC_DEBOUNCE_MS + 100);
    await Promise.resolve();
    expect(mockState.batchCommitCount).toBe(0);

    // Completing session + granting sticker + IOE + mission within 2s batches into ONE sync
    await sessionsRepo.create({
      profileId: profile.id,
      type: 'practice',
      topicId: 't01',
      endedAt: '2026-12-06T08:00:00Z',
      stars: 2,
      items: [{ wordId: 'hello', correct: true }],
    });
    await rewardsRepo.grant(profile.id, 't01');
    await ioeResultsRepo.save({
      profileId: profile.id,
      examId: 'level-1',
      score: 90,
      byType: { Q6: [9, 10] },
      durationSec: 120,
    });
    await missionsRepo.setDailyMission(profile.id, '2026-12-06', 'daily_home_3');
    await missionsRepo.markDoneByChild(profile.id, '2026-12-06', true);

    expect(useCloudSyncStore.getState().hasPendingChanges).toBe(true);

    // Not pushed before debounce expires
    vi.advanceTimersByTime(SYNC_DEBOUNCE_MS - 200);
    await Promise.resolve();
    expect(mockState.batchCommitCount).toBe(0);

    // Pushed once after ~2s debounce
    vi.advanceTimersByTime(300);
    await vi.waitFor(() => {
      expect(mockState.batchCommitCount).toBe(1);
      expect(useCloudSyncStore.getState().hasPendingChanges).toBe(false);
      expect(useCloudSyncStore.getState().status).toBe('idle');
    });
  });

  it('does not push when signed out (guest mode)', async () => {
    cleanupSync = initCloudSync();
    useCloudSyncStore.setState({
      configured: true,
      initialized: true,
      user: null,
      status: 'signed-out',
      hasPendingChanges: false,
    });

    const profile = await profilesRepo.create({
      id: 'p_guest',
      name: 'Na',
      avatar: '/img/ui/avatar_kid.png',
    });
    await sessionsRepo.create({
      profileId: profile.id,
      type: 'flashcard',
      topicId: 't01',
      endedAt: '2026-12-06T08:00:00Z',
      stars: 1,
      items: [],
    });

    vi.advanceTimersByTime(SYNC_DEBOUNCE_MS + 100);
    await Promise.resolve();
    expect(mockState.batchCommitCount).toBe(0);
    expect(useCloudSyncStore.getState().hasPendingChanges).toBe(false);
  });

  it('queues pending changes when offline and retries automatically when back online', async () => {
    cleanupSync = initCloudSync();
    useCloudSyncStore.setState({
      configured: true,
      initialized: true,
      user: {
        uid: 'u_parent_1',
        email: 'parent@example.com',
        displayName: 'Ba Bin',
        photoURL: null,
      },
      status: 'idle',
      hasPendingChanges: false,
    });

    // Go offline and complete a session
    mockState.online = false;
    window.dispatchEvent(new Event('offline'));

    const profile = await profilesRepo.create({
      id: 'p_off',
      name: 'Sóc',
      avatar: '/img/ui/avatar_kid.png',
    });
    await sessionsRepo.create({
      profileId: profile.id,
      type: 'story-quiz',
      topicId: 'story_quiz_st_t05_lost_pencil',
      endedAt: '2026-12-06T09:00:00Z',
      stars: 0,
      items: [],
    });

    vi.advanceTimersByTime(SYNC_DEBOUNCE_MS + 100);
    await Promise.resolve();
    expect(mockState.batchCommitCount).toBe(0);
    expect(useCloudSyncStore.getState().hasPendingChanges).toBe(true);
    expect(useCloudSyncStore.getState().status).toBe('offline');

    // Come back online -> retries sync and clears queue
    mockState.online = true;
    window.dispatchEvent(new Event('online'));

    await vi.waitFor(() => {
      expect(mockState.batchCommitCount).toBe(1);
      expect(useCloudSyncStore.getState().hasPendingChanges).toBe(false);
      expect(useCloudSyncStore.getState().status).toBe('idle');
    });
  });

  it('rejects Google sign-in cleanly with Vietnamese message when offline', async () => {
    mockState.online = false;
    useCloudSyncStore.setState({
      configured: true,
      initialized: true,
      user: null,
      status: 'signed-out',
    });

    const ok = await signInParentGoogle();
    expect(ok).toBe(false);
    expect(useCloudSyncStore.getState().error).toBe('Cần mạng để đăng nhập.');
  });
});
