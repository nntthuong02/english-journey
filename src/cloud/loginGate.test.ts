import { beforeEach, describe, expect, it } from 'vitest';
import {
  GUEST_MODE_STORAGE_KEY,
  getLoginGateDecision,
  isGuestModeSelected,
  setGuestModeSelected,
} from './loginGate';
import type { CloudUser } from './types';

const SAMPLE_USER: CloudUser = {
  uid: 'uid_parent_1',
  email: 'parent@example.com',
  displayName: 'Mẹ Bin',
  photoURL: null,
};

describe('loginGate decision logic', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  it('bypasses login screen when Firebase is not configured (dev / missing env)', () => {
    const decision = getLoginGateDecision({
      configured: false,
      initialized: false,
      user: null,
      guestSelected: false,
      offline: false,
    });
    expect(decision).toEqual({
      view: 'bypass',
      reason: 'not-configured',
      canSignInWithGoogle: false,
      canEnterGuest: true,
    });
  });

  it('bypasses login screen when user is already signed in (online or offline)', () => {
    const onlineDecision = getLoginGateDecision({
      configured: true,
      initialized: true,
      user: SAMPLE_USER,
      guestSelected: false,
      offline: false,
    });
    expect(onlineDecision.view).toBe('bypass');
    expect(onlineDecision.reason).toBe('signed-in');

    const offlineDecision = getLoginGateDecision({
      configured: true,
      initialized: true,
      user: SAMPLE_USER,
      guestSelected: false,
      offline: true,
    });
    expect(offlineDecision.view).toBe('bypass');
    expect(offlineDecision.reason).toBe('signed-in');
    expect(offlineDecision.canSignInWithGoogle).toBe(false);
  });

  it('bypasses login screen when guest mode was chosen in the current session', () => {
    const decision = getLoginGateDecision({
      configured: true,
      initialized: true,
      user: null,
      guestSelected: true,
      offline: false,
    });
    expect(decision.view).toBe('bypass');
    expect(decision.reason).toBe('guest');
  });

  it('shows loading state while auth state is still initializing', () => {
    const decision = getLoginGateDecision({
      configured: true,
      initialized: false,
      user: null,
      guestSelected: false,
      offline: false,
    });
    expect(decision.view).toBe('loading');
    expect(decision.reason).toBe('checking-auth');
  });

  it('shows login screen with Google enabled when online and unauthenticated', () => {
    const decision = getLoginGateDecision({
      configured: true,
      initialized: true,
      user: null,
      guestSelected: false,
      offline: false,
    });
    expect(decision).toEqual({
      view: 'login',
      reason: 'unauthenticated',
      canSignInWithGoogle: true,
      canEnterGuest: true,
    });
  });

  it('shows login screen with Google disabled and guest allowed when offline', () => {
    const decision = getLoginGateDecision({
      configured: true,
      initialized: true,
      user: null,
      guestSelected: false,
      offline: true,
    });
    expect(decision).toEqual({
      view: 'login',
      reason: 'offline',
      canSignInWithGoogle: false,
      canEnterGuest: true,
    });
  });

  it('persists guest choice in sessionStorage only (not localStorage)', () => {
    expect(isGuestModeSelected()).toBe(false);
    setGuestModeSelected(true);
    expect(isGuestModeSelected()).toBe(true);
    expect(window.sessionStorage.getItem(GUEST_MODE_STORAGE_KEY)).toBe('1');
    expect(window.localStorage.getItem(GUEST_MODE_STORAGE_KEY)).toBeNull();

    setGuestModeSelected(false);
    expect(isGuestModeSelected()).toBe(false);
  });
});
