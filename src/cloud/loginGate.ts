import type { CloudUser } from './types';

export const GUEST_MODE_STORAGE_KEY = 'kiddo_guest_mode_v1';

export type LoginGateView = 'bypass' | 'loading' | 'login';

export type LoginGateReason =
  | 'not-configured'
  | 'signed-in'
  | 'guest'
  | 'checking-auth'
  | 'unauthenticated'
  | 'offline';

export interface LoginGateInput {
  configured: boolean;
  initialized: boolean;
  user: CloudUser | null;
  guestSelected: boolean;
  offline: boolean;
}

export interface LoginGateDecision {
  view: LoginGateView;
  reason: LoginGateReason;
  canSignInWithGoogle: boolean;
  canEnterGuest: boolean;
}

export function isGuestModeSelected(): boolean {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return false;
    }
    return window.sessionStorage.getItem(GUEST_MODE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setGuestModeSelected(selected: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return;
    }
    if (selected) {
      window.sessionStorage.setItem(GUEST_MODE_STORAGE_KEY, '1');
    } else {
      window.sessionStorage.removeItem(GUEST_MODE_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
}

/**
 * Determines whether the app entry screen (/) should bypass to child profile selection (S00),
 * show a brief auth-check loading state, or display the parent Google/Guest login gate.
 */
export function getLoginGateDecision(input: LoginGateInput): LoginGateDecision {
  if (!input.configured) {
    return {
      view: 'bypass',
      reason: 'not-configured',
      canSignInWithGoogle: false,
      canEnterGuest: true,
    };
  }

  if (input.user !== null) {
    return {
      view: 'bypass',
      reason: 'signed-in',
      canSignInWithGoogle: !input.offline,
      canEnterGuest: true,
    };
  }

  if (input.guestSelected) {
    return {
      view: 'bypass',
      reason: 'guest',
      canSignInWithGoogle: !input.offline,
      canEnterGuest: true,
    };
  }

  if (!input.initialized) {
    return {
      view: 'loading',
      reason: 'checking-auth',
      canSignInWithGoogle: !input.offline,
      canEnterGuest: true,
    };
  }

  if (input.offline) {
    return {
      view: 'login',
      reason: 'offline',
      canSignInWithGoogle: false,
      canEnterGuest: true,
    };
  }

  return {
    view: 'login',
    reason: 'unauthenticated',
    canSignInWithGoogle: true,
    canEnterGuest: true,
  };
}
