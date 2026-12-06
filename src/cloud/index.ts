export { isFirebaseConfigured, readFirebaseConfig } from './firebase';
export { formatFirebaseErrorVi } from './auth';
export {
  GUEST_MODE_STORAGE_KEY,
  getLoginGateDecision,
  isGuestModeSelected,
  setGuestModeSelected,
  type LoginGateDecision,
  type LoginGateInput,
  type LoginGateReason,
  type LoginGateView,
} from './loginGate';
export {
  SYNC_DEBOUNCE_MS,
  clearCloudAndOrLocal,
  initCloudSync,
  resetCloudSyncForTests,
  resolveAccountSwitch,
  signInParentGoogle,
  signOutParentGoogle,
  syncNow,
  useCloudSyncStore,
} from './sync';
export {
  mergeDatasets,
  mergeIoeResult,
  mergeIoeResultsList,
  mergeMission,
  mergeMissionsList,
  mergeMistake,
  mergeMistakesList,
  mergePet,
  mergeProfile,
  mergeProfilesList,
  mergeReward,
  mergeRewardsList,
  mergeSession,
  mergeSessionsList,
  mergeVideo,
  mergeVideosList,
  mergeWordProgress,
  mergeWordProgressList,
} from './merge';
export type {
  CloudDataset,
  CloudSyncState,
  CloudSyncStatus,
  CloudUser,
  CloudVideoRecord,
  PendingAccountSwitch,
} from './types';
