import { create } from 'zustand';
import { clearPetProgress, getPetProgress, savePetProgress } from '../app/petState';
import { useProfileStore } from '../app/profileStore';
import { loadAllWords } from '../content';
import { db, exportProgressJson, profilesRepo } from '../db';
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
import { nowIso } from '../db/utils';
import {
  clearCustomVideos,
  loadCustomVideosRaw,
  replaceCustomVideos,
} from '../features/shared/speakingHelpers';
import {
  formatFirebaseErrorVi,
  signInWithGoogle as firebaseSignInWithGoogle,
  signOutCloud as firebaseSignOutCloud,
  subscribeAuthState,
} from './auth';
import { getFirebaseClient, isFirebaseConfigured } from './firebase';
import { setGuestModeSelected } from './loginGate';
import { mergeDatasets } from './merge';
import { onLocalDataChanged, runWithoutSyncNotification } from './syncEvents';
import type { CloudDataset, CloudSyncState, CloudUser, CloudVideoRecord } from './types';

const CLOUD_LAST_UID_KEY = 'kiddo_cloud_last_uid';
const CLOUD_LAST_EMAIL_KEY = 'kiddo_cloud_last_email';
const CLOUD_LAST_SYNC_KEY = 'kiddo_cloud_last_sync';
const CLOUD_DIRTY_KEY = 'kiddo_cloud_dirty';
const PRE_SYNC_BACKUP_KEY = 'kiddo_cloud_pre_sync_backup_v1';
const BATCH_WRITE_LIMIT = 400;
export const SYNC_DEBOUNCE_MS = 2000;

function readStorage(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // ignore storage errors
  }
}

function isNavigatorOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function encodeDocId(raw: string): string {
  return raw.replace(/\//g, '__SLASH__');
}

function buildWordTopicMap(): Map<string, string> {
  const map = new Map<string, string>();
  try {
    for (const word of loadAllWords()) {
      map.set(word.id, word.topic);
    }
  } catch {
    // ignore if content not loaded
  }
  return map;
}

export async function readLocalDataset(): Promise<CloudDataset> {
  const [profiles, wordProgress, sessions, rewards, ioeResults, mistakes, missions] =
    await Promise.all([
      profilesRepo.listAllIncludingDeleted(),
      db.wordProgress.toArray(),
      db.sessions.toArray(),
      db.rewards.toArray(),
      db.ioeResults.toArray(),
      db.mistakes.toArray(),
      db.missions.toArray(),
    ]);

  const petsByProfile: Record<string, PetSnapshot> = {};
  for (const profile of profiles) {
    if (profile.deletedAt) continue;
    const pet = getPetProgress(profile.id);
    if (pet.growthPoints > 0 || pet.spentStars > 0 || pet.updatedAt || profile.pet) {
      petsByProfile[profile.id] = {
        growthPoints: pet.growthPoints || profile.pet?.growthPoints || 0,
        spentStars: pet.spentStars || profile.pet?.spentStars || 0,
        ...(pet.updatedAt ? { updatedAt: pet.updatedAt } : {}),
      };
    }
  }

  return {
    profiles,
    wordProgress,
    sessions,
    rewards,
    ioeResults,
    mistakes,
    missions,
    petsByProfile,
    videos: loadCustomVideosRaw(),
  };
}

function hasMeaningfulLocalData(dataset: CloudDataset): boolean {
  const hasActiveProfile = dataset.profiles.some((p) => !p.deletedAt);
  return (
    hasActiveProfile ||
    dataset.wordProgress.length > 0 ||
    dataset.sessions.length > 0 ||
    dataset.rewards.length > 0 ||
    dataset.ioeResults.length > 0 ||
    dataset.mistakes.length > 0 ||
    dataset.missions.length > 0 ||
    dataset.videos.some((v) => !v.deletedAt)
  );
}

async function createPreSyncSafetyBackup(): Promise<void> {
  try {
    const json = await exportProgressJson(db, { includeRecordings: false, pretty: false });
    writeStorage(PRE_SYNC_BACKUP_KEY, json);
  } catch {
    // non-fatal safeguard
  }
}

export async function applyMergedDatasetToLocal(merged: CloudDataset): Promise<void> {
  const profilesWithPets: ProfileRecord[] = merged.profiles.map((profile) => {
    const pet = merged.petsByProfile[profile.id];
    return pet && !profile.deletedAt ? { ...profile, pet } : profile;
  });

  await runWithoutSyncNotification(async () => {
    await db.transaction(
      'rw',
      [
        db.profiles,
        db.wordProgress,
        db.sessions,
        db.rewards,
        db.ioeResults,
        db.mistakes,
        db.missions,
      ],
      async () => {
        await Promise.all([
          db.profiles.clear(),
          db.wordProgress.clear(),
          db.sessions.clear(),
          db.rewards.clear(),
          db.ioeResults.clear(),
          db.mistakes.clear(),
          db.missions.clear(),
        ]);

        await Promise.all([
          profilesWithPets.length > 0 ? db.profiles.bulkPut(profilesWithPets) : Promise.resolve(),
          merged.wordProgress.length > 0
            ? db.wordProgress.bulkPut(merged.wordProgress)
            : Promise.resolve(),
          merged.sessions.length > 0 ? db.sessions.bulkPut(merged.sessions) : Promise.resolve(),
          merged.rewards.length > 0 ? db.rewards.bulkPut(merged.rewards) : Promise.resolve(),
          merged.ioeResults.length > 0
            ? db.ioeResults.bulkPut(merged.ioeResults)
            : Promise.resolve(),
          merged.mistakes.length > 0 ? db.mistakes.bulkPut(merged.mistakes) : Promise.resolve(),
          merged.missions.length > 0 ? db.missions.bulkPut(merged.missions) : Promise.resolve(),
        ]);
      },
    );

    for (const profile of profilesWithPets) {
      if (profile.deletedAt) {
        clearPetProgress(profile.id);
        continue;
      }
      const pet = merged.petsByProfile[profile.id] ?? profile.pet;
      if (pet) {
        savePetProgress(profile.id, pet, { silent: true });
      }
    }

    replaceCustomVideos(merged.videos);
    await useProfileStore.getState().hydrate();
  });
}

async function readRemoteDataset(
  firestoreDb: import('firebase/firestore').Firestore,
  uid: string,
): Promise<CloudDataset> {
  const { collection, getDocs } = await import('firebase/firestore');

  const [profilesSnap, videosSnap] = await Promise.all([
    getDocs(collection(firestoreDb, 'users', uid, 'profiles')),
    getDocs(collection(firestoreDb, 'users', uid, 'videos')),
  ]);

  const profiles: ProfileRecord[] = [];
  const petsByProfile: Record<string, PetSnapshot> = {};
  const wordProgress: WordProgressRecord[] = [];
  const sessions: SessionRecord[] = [];
  const rewards: RewardRecord[] = [];
  const ioeResults: IoeResultRecord[] = [];
  const mistakes: MistakeRecord[] = [];
  const missions: MissionRecord[] = [];

  await Promise.all(
    profilesSnap.docs.map(async (profileDoc) => {
      const data = profileDoc.data() as Omit<ProfileRecord, 'id'>;
      const profileId = profileDoc.id;
      const profile: ProfileRecord = {
        ...data,
        id: profileId,
      };
      profiles.push(profile);
      if (data.pet && !data.deletedAt) {
        petsByProfile[profileId] = data.pet;
      }
      if (data.deletedAt) {
        return;
      }

      const [progSnap, sessSnap, rewSnap, ioeSnap, misSnap, missSnap] = await Promise.all([
        getDocs(collection(firestoreDb, 'users', uid, 'profiles', profileId, 'progress')),
        getDocs(collection(firestoreDb, 'users', uid, 'profiles', profileId, 'sessions')),
        getDocs(collection(firestoreDb, 'users', uid, 'profiles', profileId, 'rewards')),
        getDocs(collection(firestoreDb, 'users', uid, 'profiles', profileId, 'ioeResults')),
        getDocs(collection(firestoreDb, 'users', uid, 'profiles', profileId, 'mistakes')),
        getDocs(collection(firestoreDb, 'users', uid, 'profiles', profileId, 'missions')),
      ]);

      for (const docSnap of progSnap.docs) {
        const topicData = docSnap.data() as {
          words?: Record<string, Omit<WordProgressRecord, 'profileId' | 'wordId'>>;
          updatedAt?: string;
        };
        const wordsMap = topicData.words ?? {};
        for (const [wordId, entry] of Object.entries(wordsMap)) {
          wordProgress.push({
            ...entry,
            profileId,
            wordId,
            updatedAt: entry.updatedAt ?? topicData.updatedAt,
          });
        }
      }

      for (const docSnap of sessSnap.docs) {
        const sData = docSnap.data() as Omit<SessionRecord, 'id' | 'profileId'>;
        sessions.push({
          ...sData,
          id: docSnap.id,
          profileId,
        });
      }

      for (const docSnap of rewSnap.docs) {
        const rData = docSnap.data() as { earnedAt?: string };
        rewards.push({
          profileId,
          stickerId: docSnap.id,
          earnedAt: rData.earnedAt ?? nowIso(),
        });
      }

      for (const docSnap of ioeSnap.docs) {
        const ioeData = docSnap.data() as Omit<IoeResultRecord, 'id' | 'profileId'>;
        ioeResults.push({
          ...ioeData,
          id: docSnap.id,
          profileId,
        });
      }

      for (const docSnap of misSnap.docs) {
        const mData = docSnap.data() as Partial<MistakeRecord>;
        mistakes.push({
          profileId,
          questionKey: mData.questionKey ?? docSnap.id,
          firstWrongAt: mData.firstWrongAt ?? nowIso(),
          nextAsk: mData.nextAsk ?? nowIso().slice(0, 10),
          count: mData.count ?? 1,
          ...(mData.updatedAt ? { updatedAt: mData.updatedAt } : {}),
        });
      }

      for (const docSnap of missSnap.docs) {
        const msData = docSnap.data() as Omit<MissionRecord, 'profileId'>;
        missions.push({
          ...msData,
          profileId,
        });
      }
    }),
  );

  const videos: CloudVideoRecord[] = videosSnap.docs.map((docSnap) => ({
    ...(docSnap.data() as Omit<CloudVideoRecord, 'id'>),
    id: docSnap.id,
  }));

  return {
    profiles,
    wordProgress,
    sessions,
    rewards,
    ioeResults,
    mistakes,
    missions,
    petsByProfile,
    videos,
  };
}

interface PendingWriteOp {
  kind: 'set' | 'delete';
  ref: import('firebase/firestore').DocumentReference;
  data?: Record<string, unknown>;
  merge?: boolean;
}

async function commitBatchedOps(
  firestoreDb: import('firebase/firestore').Firestore,
  ops: PendingWriteOp[],
): Promise<void> {
  if (ops.length === 0) return;
  const { writeBatch } = await import('firebase/firestore');

  for (let i = 0; i < ops.length; i += BATCH_WRITE_LIMIT) {
    const slice = ops.slice(i, i + BATCH_WRITE_LIMIT);
    const batch = writeBatch(firestoreDb);
    for (const op of slice) {
      if (op.kind === 'delete') {
        batch.delete(op.ref);
      } else if (op.merge) {
        batch.set(op.ref, stripUndefined(op.data ?? {}), { merge: true });
      } else {
        batch.set(op.ref, stripUndefined(op.data ?? {}));
      }
    }
    await batch.commit();
  }
}

async function pushDatasetToFirestore(
  firestoreDb: import('firebase/firestore').Firestore,
  uid: string,
  dataset: CloudDataset,
): Promise<void> {
  const { doc } = await import('firebase/firestore');
  const ops: PendingWriteOp[] = [];
  const timestamp = nowIso();
  const wordTopicMap = buildWordTopicMap();

  ops.push({
    kind: 'set',
    ref: doc(firestoreDb, 'users', uid),
    data: {
      schemaVersion: 1,
      updatedAt: timestamp,
    },
    merge: true,
  });

  const activeProfileIds = new Set(
    dataset.profiles.filter((p) => !p.deletedAt).map((p) => p.id),
  );

  for (const profile of dataset.profiles) {
    const pet = dataset.petsByProfile[profile.id] ?? profile.pet;
    ops.push({
      kind: 'set',
      ref: doc(firestoreDb, 'users', uid, 'profiles', profile.id),
      data: {
        name: profile.name,
        avatar: profile.avatar,
        createdAt: profile.createdAt,
        settings: profile.settings,
        pet: profile.deletedAt ? undefined : pet,
        updatedAt: profile.updatedAt ?? profile.createdAt,
        deletedAt: profile.deletedAt,
      },
    });
  }

  // Group wordProgress by profileId -> topicId to minimize Firestore document writes (docs/12 §3)
  const progressByProfileAndTopic = new Map<
    string,
    Map<string, Record<string, Omit<WordProgressRecord, 'profileId' | 'wordId'>>>
  >();
  for (const wp of dataset.wordProgress) {
    if (!activeProfileIds.has(wp.profileId)) continue;
    const topicId = wordTopicMap.get(wp.wordId) ?? 'other';
    let byTopic = progressByProfileAndTopic.get(wp.profileId);
    if (!byTopic) {
      byTopic = new Map();
      progressByProfileAndTopic.set(wp.profileId, byTopic);
    }
    let wordsMap = byTopic.get(topicId);
    if (!wordsMap) {
      wordsMap = {};
      byTopic.set(topicId, wordsMap);
    }
    wordsMap[wp.wordId] = {
      box: wp.box,
      due: wp.due,
      seen: wp.seen,
      correct: wp.correct,
      wrong: wp.wrong,
      lastLevel: wp.lastLevel,
      letterErrors: wp.letterErrors,
      updatedAt: wp.updatedAt,
    };
  }

  for (const [profileId, byTopic] of progressByProfileAndTopic.entries()) {
    for (const [topicId, words] of byTopic.entries()) {
      ops.push({
        kind: 'set',
        ref: doc(firestoreDb, 'users', uid, 'profiles', profileId, 'progress', topicId),
        data: {
          words,
          updatedAt: timestamp,
        },
      });
    }
  }

  for (const session of dataset.sessions) {
    if (!activeProfileIds.has(session.profileId)) continue;
    ops.push({
      kind: 'set',
      ref: doc(firestoreDb, 'users', uid, 'profiles', session.profileId, 'sessions', session.id),
      data: session as unknown as Record<string, unknown>,
    });
  }

  for (const reward of dataset.rewards) {
    if (!activeProfileIds.has(reward.profileId)) continue;
    ops.push({
      kind: 'set',
      ref: doc(
        firestoreDb,
        'users',
        uid,
        'profiles',
        reward.profileId,
        'rewards',
        encodeDocId(reward.stickerId),
      ),
      data: { earnedAt: reward.earnedAt },
    });
  }

  for (const ioe of dataset.ioeResults) {
    if (!activeProfileIds.has(ioe.profileId)) continue;
    ops.push({
      kind: 'set',
      ref: doc(firestoreDb, 'users', uid, 'profiles', ioe.profileId, 'ioeResults', ioe.id),
      data: ioe as unknown as Record<string, unknown>,
    });
  }

  for (const mistake of dataset.mistakes) {
    if (!activeProfileIds.has(mistake.profileId)) continue;
    ops.push({
      kind: 'set',
      ref: doc(
        firestoreDb,
        'users',
        uid,
        'profiles',
        mistake.profileId,
        'mistakes',
        encodeDocId(mistake.questionKey),
      ),
      data: mistake as unknown as Record<string, unknown>,
    });
  }

  for (const mission of dataset.missions) {
    if (!activeProfileIds.has(mission.profileId)) continue;
    ops.push({
      kind: 'set',
      ref: doc(
        firestoreDb,
        'users',
        uid,
        'profiles',
        mission.profileId,
        'missions',
        encodeDocId(`${mission.date}_${mission.missionId}`),
      ),
      data: mission as unknown as Record<string, unknown>,
    });
  }

  for (const video of dataset.videos) {
    ops.push({
      kind: 'set',
      ref: doc(firestoreDb, 'users', uid, 'videos', video.id),
      data: video as unknown as Record<string, unknown>,
    });
  }

  await commitBatchedOps(firestoreDb, ops);
}

export async function deleteAllCloudDataForUser(uid: string): Promise<void> {
  const client = await getFirebaseClient();
  if (!client) return;
  const { collection, doc, getDocs } = await import('firebase/firestore');

  const ops: PendingWriteOp[] = [];
  const [profilesSnap, videosSnap] = await Promise.all([
    getDocs(collection(client.db, 'users', uid, 'profiles')),
    getDocs(collection(client.db, 'users', uid, 'videos')),
  ]);

  const subcollections = [
    'progress',
    'sessions',
    'rewards',
    'ioeResults',
    'mistakes',
    'missions',
  ] as const;

  for (const profileDoc of profilesSnap.docs) {
    const subs = await Promise.all(
      subcollections.map((sub) =>
        getDocs(collection(client.db, 'users', uid, 'profiles', profileDoc.id, sub)),
      ),
    );
    for (const snap of subs) {
      for (const d of snap.docs) {
        ops.push({ kind: 'delete', ref: d.ref });
      }
    }
    ops.push({ kind: 'delete', ref: profileDoc.ref });
  }

  for (const videoDoc of videosSnap.docs) {
    ops.push({ kind: 'delete', ref: videoDoc.ref });
  }

  ops.push({ kind: 'delete', ref: doc(client.db, 'users', uid) });
  await commitBatchedOps(client.db, ops);
}

export const useCloudSyncStore = create<CloudSyncState>(() => ({
  configured: isFirebaseConfigured(),
  initialized: false,
  user: null,
  status: isFirebaseConfigured() ? 'signed-out' : 'disabled',
  hasPendingChanges: readStorage(CLOUD_DIRTY_KEY) === '1',
  lastSyncedAt: readStorage(CLOUD_LAST_SYNC_KEY),
  error: null,
  pendingSwitch: null,
}));

let activeSyncPromise: Promise<boolean> | null = null;
let debounceTimer: number | null = null;
let initializedRuntime = false;

export async function syncNow(): Promise<boolean> {
  if (activeSyncPromise) {
    return activeSyncPromise;
  }

  const run = async (): Promise<boolean> => {
    const state = useCloudSyncStore.getState();
    if (!state.configured) {
      useCloudSyncStore.setState({ status: 'disabled' });
      return false;
    }
    if (!state.user) {
      useCloudSyncStore.setState({ status: 'signed-out' });
      return false;
    }
    if (state.pendingSwitch) {
      useCloudSyncStore.setState({ status: 'needs-switch-confirm' });
      return false;
    }
    if (isNavigatorOffline()) {
      writeStorage(CLOUD_DIRTY_KEY, '1');
      useCloudSyncStore.setState({
        status: 'offline',
        hasPendingChanges: true,
        error: 'Thiết bị đang ngoại tuyến. Dữ liệu sẽ tự đồng bộ khi có mạng.',
      });
      return false;
    }

    const client = await getFirebaseClient();
    if (!client) {
      useCloudSyncStore.setState({
        status: 'error',
        error: 'Không khởi tạo được kết nối Firebase.',
      });
      return false;
    }

    useCloudSyncStore.setState({ status: 'syncing', error: null });

    try {
      const uid = state.user.uid;
      const lastUid = readStorage(CLOUD_LAST_UID_KEY);
      const local = await readLocalDataset();

      if (!lastUid && hasMeaningfulLocalData(local)) {
        await createPreSyncSafetyBackup();
      }

      const remote = await readRemoteDataset(client.db, uid);
      const merged = mergeDatasets(local, remote);

      await applyMergedDatasetToLocal(merged);
      await pushDatasetToFirestore(client.db, uid, merged);

      const syncedAt = nowIso();
      writeStorage(CLOUD_LAST_UID_KEY, uid);
      writeStorage(CLOUD_LAST_EMAIL_KEY, state.user.email ?? '');
      writeStorage(CLOUD_LAST_SYNC_KEY, syncedAt);
      writeStorage(CLOUD_DIRTY_KEY, null);

      useCloudSyncStore.setState({
        status: 'idle',
        hasPendingChanges: false,
        lastSyncedAt: syncedAt,
        error: null,
      });
      return true;
    } catch (error) {
      writeStorage(CLOUD_DIRTY_KEY, '1');
      useCloudSyncStore.setState({
        status: isNavigatorOffline() ? 'offline' : 'error',
        hasPendingChanges: true,
        error: formatFirebaseErrorVi(error),
      });
      return false;
    }
  };

  activeSyncPromise = run().finally(() => {
    activeSyncPromise = null;
  });
  return activeSyncPromise;
}

async function handleSignedInUser(user: CloudUser): Promise<void> {
  const lastUid = readStorage(CLOUD_LAST_UID_KEY);
  const lastEmail = readStorage(CLOUD_LAST_EMAIL_KEY);

  if (lastUid && lastUid !== user.uid) {
    const local = await readLocalDataset();
    if (hasMeaningfulLocalData(local)) {
      useCloudSyncStore.setState({
        user,
        initialized: true,
        status: 'needs-switch-confirm',
        error: null,
        pendingSwitch: {
          previousUid: lastUid,
          previousEmail: lastEmail || null,
          nextUser: user,
        },
      });
      return;
    }
  }

  setGuestModeSelected(false);
  useCloudSyncStore.setState({
    user,
    initialized: true,
    pendingSwitch: null,
    error: null,
  });
  await syncNow();
}

export async function signInParentGoogle(): Promise<boolean> {
  if (!isFirebaseConfigured()) {
    useCloudSyncStore.setState({
      configured: false,
      status: 'disabled',
      error: 'Chưa cấu hình biến môi trường Firebase.',
    });
    return false;
  }

  if (isNavigatorOffline()) {
    useCloudSyncStore.setState({
      status: useCloudSyncStore.getState().user ? 'offline' : 'signed-out',
      error: 'Cần mạng để đăng nhập.',
    });
    return false;
  }

  useCloudSyncStore.setState({ status: 'syncing', error: null });
  try {
    const user = await firebaseSignInWithGoogle();
    await handleSignedInUser(user);
    return !useCloudSyncStore.getState().error;
  } catch (error) {
    useCloudSyncStore.setState({
      status: useCloudSyncStore.getState().user ? 'error' : 'signed-out',
      error: formatFirebaseErrorVi(error),
    });
    return false;
  }
}

export async function resolveAccountSwitch(
  choice: 'merge' | 'replace-local' | 'cancel',
): Promise<boolean> {
  const state = useCloudSyncStore.getState();
  const pending = state.pendingSwitch;
  if (!pending) return false;

  if (choice === 'cancel') {
    await firebaseSignOutCloud();
    useCloudSyncStore.setState({
      user: null,
      pendingSwitch: null,
      status: 'signed-out',
      error: null,
    });
    return false;
  }

  await createPreSyncSafetyBackup();

  if (choice === 'replace-local') {
    await runWithoutSyncNotification(async () => {
      await db.transaction(
        'rw',
        [
          db.profiles,
          db.wordProgress,
          db.sessions,
          db.rewards,
          db.ioeResults,
          db.mistakes,
          db.missions,
        ],
        async () => {
          await Promise.all([
            db.profiles.clear(),
            db.wordProgress.clear(),
            db.sessions.clear(),
            db.rewards.clear(),
            db.ioeResults.clear(),
            db.mistakes.clear(),
            db.missions.clear(),
          ]);
        },
      );
      clearPetProgress();
      clearCustomVideos();
      useProfileStore.getState().clearActiveProfile();
      await useProfileStore.getState().hydrate();
    });
  }

  writeStorage(CLOUD_LAST_UID_KEY, pending.nextUser.uid);
  writeStorage(CLOUD_LAST_EMAIL_KEY, pending.nextUser.email ?? '');
  useCloudSyncStore.setState({
    user: pending.nextUser,
    pendingSwitch: null,
    error: null,
  });
  return syncNow();
}

export async function signOutParentGoogle(): Promise<void> {
  await firebaseSignOutCloud();
  writeStorage(CLOUD_DIRTY_KEY, null);
  useCloudSyncStore.setState({
    user: null,
    pendingSwitch: null,
    hasPendingChanges: false,
    status: isFirebaseConfigured() ? 'signed-out' : 'disabled',
    error: null,
  });
}

export async function clearCloudAndOrLocal(options: { includeCloud: boolean }): Promise<void> {
  const state = useCloudSyncStore.getState();
  if (options.includeCloud && state.user) {
    await deleteAllCloudDataForUser(state.user.uid);
    writeStorage(CLOUD_LAST_SYNC_KEY, null);
    useCloudSyncStore.setState({ lastSyncedAt: null });
  }
  writeStorage(CLOUD_DIRTY_KEY, null);
  writeStorage(CLOUD_LAST_UID_KEY, null);
  writeStorage(CLOUD_LAST_EMAIL_KEY, null);
  useCloudSyncStore.setState({ hasPendingChanges: false });
}

function schedulePushSync(): void {
  const state = useCloudSyncStore.getState();
  if (!state.configured || !state.user || state.pendingSwitch) {
    return;
  }
  writeStorage(CLOUD_DIRTY_KEY, '1');
  if (isNavigatorOffline()) {
    if (debounceTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    useCloudSyncStore.setState({
      hasPendingChanges: true,
      status: 'offline',
      error: 'Thiết bị đang ngoại tuyến. Dữ liệu sẽ tự đồng bộ khi có mạng.',
    });
    return;
  }
  useCloudSyncStore.setState({ hasPendingChanges: true });
  if (typeof window === 'undefined') return;
  if (debounceTimer !== null) {
    window.clearTimeout(debounceTimer);
  }
  debounceTimer = window.setTimeout(() => {
    debounceTimer = null;
    void syncNow();
  }, SYNC_DEBOUNCE_MS);
}

export function initCloudSync(): () => void {
  if (!isFirebaseConfigured()) {
    useCloudSyncStore.setState({
      configured: false,
      initialized: true,
      status: 'disabled',
    });
    return () => {};
  }

  useCloudSyncStore.setState({
    configured: true,
    hasPendingChanges: readStorage(CLOUD_DIRTY_KEY) === '1',
  });

  if (initializedRuntime) {
    return () => {};
  }
  initializedRuntime = true;

  let unsubAuth: (() => void) | null = null;
  let disposed = false;

  const unsubLocal = onLocalDataChanged(() => {
    schedulePushSync();
  });

  const handleOnline = () => {
    const s = useCloudSyncStore.getState();
    const hasQueued =
      s.hasPendingChanges ||
      s.status === 'offline' ||
      s.status === 'error' ||
      readStorage(CLOUD_DIRTY_KEY) === '1';
    if (s.configured && s.user && !s.pendingSwitch && hasQueued) {
      void syncNow();
    }
  };

  const handleOffline = () => {
    const s = useCloudSyncStore.getState();
    if (s.user) {
      useCloudSyncStore.setState({
        status: 'offline',
        error: 'Thiết bị đang ngoại tuyến. Bé vẫn học bình thường.',
      });
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
  }

  const bootstrapTimer =
    typeof window !== 'undefined'
      ? window.setTimeout(() => {
          void subscribeAuthState((user) => {
            if (disposed) return;
            if (!user) {
              useCloudSyncStore.setState({
                user: null,
                initialized: true,
                pendingSwitch: null,
                status: 'signed-out',
              });
              return;
            }
            void handleSignedInUser(user);
          }).then((unsub) => {
            if (disposed) {
              unsub();
            } else {
              unsubAuth = unsub;
            }
          });
        }, 0)
      : undefined;

  return () => {
    disposed = true;
    initializedRuntime = false;
    if (bootstrapTimer !== undefined && typeof window !== 'undefined') {
      window.clearTimeout(bootstrapTimer);
    }
    if (debounceTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    unsubLocal();
    unsubAuth?.();
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    }
  };
}

export function resetCloudSyncForTests(): void {
  if (debounceTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  activeSyncPromise = null;
  initializedRuntime = false;
  useCloudSyncStore.setState({
    configured: isFirebaseConfigured(),
    initialized: false,
    user: null,
    status: isFirebaseConfigured() ? 'signed-out' : 'disabled',
    hasPendingChanges: false,
    lastSyncedAt: null,
    error: null,
    pendingSwitch: null,
  });
}
