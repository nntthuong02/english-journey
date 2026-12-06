export const PARENT_GATE_STORAGE_KEY = 'kiddo_parent_gate_unlocked';

export function isParentGateUnlocked(): boolean {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return false;
    }
    return window.sessionStorage.getItem(PARENT_GATE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function unlockParentGate(): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return;
    }
    window.sessionStorage.setItem(PARENT_GATE_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function lockParentGate(): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return;
    }
    window.sessionStorage.removeItem(PARENT_GATE_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function resolveSafeParentNext(rawNext: string | null | undefined): string {
  if (!rawNext) return '/parent/settings';
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/parent') || trimmed.startsWith('/parent/gate')) {
    return '/parent/settings';
  }
  return trimmed;
}

export function buildParentGateUrl(targetPath?: string): string {
  if (!targetPath) {
    return '/parent/gate';
  }
  const safeTarget = resolveSafeParentNext(targetPath);
  return `/parent/gate?next=${encodeURIComponent(safeTarget)}`;
}
