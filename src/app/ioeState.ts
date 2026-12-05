import type { IoeAttemptRecord } from '../ioe';

const IOE_HISTORY_PREFIX = 'kiddo_ioe_history_';
const MAX_HISTORY_ITEMS = 200;

function historyKey(profileId: string): string {
  return `${IOE_HISTORY_PREFIX}${profileId}`;
}

export function loadIoeAttempts(profileId: string): IoeAttemptRecord[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return [];
    }
    const raw = window.localStorage.getItem(historyKey(profileId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as IoeAttemptRecord[]) : [];
  } catch {
    return [];
  }
}

export function appendIoeAttempts(
  profileId: string,
  attempts: readonly IoeAttemptRecord[],
): IoeAttemptRecord[] {
  if (attempts.length === 0) {
    return loadIoeAttempts(profileId);
  }
  const existing = loadIoeAttempts(profileId);
  const next = [...existing, ...attempts].slice(-MAX_HISTORY_ITEMS);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(historyKey(profileId), JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function clearIoeAttempts(profileId?: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (profileId) {
      window.localStorage.removeItem(historyKey(profileId));
      return;
    }
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(IOE_HISTORY_PREFIX)) {
        toRemove.push(k);
      }
    }
    for (const k of toRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage errors
  }
}
