import { create } from 'zustand';
import { profilesRepo } from '../db';
import type { ProfileRecord } from '../db/types';

export const ACTIVE_PROFILE_STORAGE_KEY = 'kiddo_active_profile_id';

export interface AvatarOption {
  id: string;
  src: string;
  label: string;
}

export const PROFILE_AVATARS: readonly AvatarOption[] = [
  { id: 'kid', src: '/img/ui/avatar_kid.png', label: 'Bạn nhỏ đội mũ' },
  { id: 'turtle_hat', src: '/img/mascot/turtle_hat.png', label: 'Rùa con thám hiểm' },
  { id: 'turtle_cheer', src: '/img/mascot/cheer.png', label: 'Rùa con vui vẻ' },
  { id: 'turtle_hint', src: '/img/mascot/hint.png', label: 'Rùa con ham học' },
];

function readStoredProfileId(): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage.getItem(ACTIVE_PROFILE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredProfileId(profileId: string | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    if (profileId) {
      window.localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, profileId);
    } else {
      window.localStorage.removeItem(ACTIVE_PROFILE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export interface ProfileStoreState {
  profiles: ProfileRecord[];
  activeProfileId: string | null;
  activeProfile: ProfileRecord | null;
  loading: boolean;
  hydrated: boolean;
  hydrate: () => Promise<ProfileRecord | null>;
  selectProfile: (profileId: string) => Promise<ProfileRecord | null>;
  createProfile: (input: { name: string; avatar: string }) => Promise<ProfileRecord>;
  clearActiveProfile: () => void;
}

export const useProfileStore = create<ProfileStoreState>((set, get) => ({
  profiles: [],
  activeProfileId: readStoredProfileId(),
  activeProfile: null,
  loading: false,
  hydrated: false,

  async hydrate() {
    set({ loading: true });
    try {
      const profiles = await profilesRepo.list();
      const storedId = get().activeProfileId ?? readStoredProfileId();
      const matched =
        (storedId ? profiles.find((p) => p.id === storedId) : undefined) ?? profiles[0] ?? null;
      const resolvedId = matched?.id ?? null;

      if (resolvedId !== storedId) {
        writeStoredProfileId(resolvedId);
      }

      set({
        profiles,
        activeProfileId: resolvedId,
        activeProfile: matched,
        loading: false,
        hydrated: true,
      });

      return matched;
    } catch {
      set({ loading: false, hydrated: true });
      return null;
    }
  },

  async selectProfile(profileId: string) {
    const existing = get().profiles.find((p) => p.id === profileId);
    const profile = existing ?? (await profilesRepo.getById(profileId)) ?? null;
    if (!profile) {
      return null;
    }
    writeStoredProfileId(profile.id);
    set((state) => ({
      activeProfileId: profile.id,
      activeProfile: profile,
      profiles: state.profiles.some((p) => p.id === profile.id)
        ? state.profiles
        : [...state.profiles, profile],
    }));
    return profile;
  },

  async createProfile({ name, avatar }) {
    const created = await profilesRepo.create({ name, avatar });
    const profiles = await profilesRepo.list();
    writeStoredProfileId(created.id);
    set({
      profiles,
      activeProfileId: created.id,
      activeProfile: created,
      hydrated: true,
    });
    return created;
  },

  clearActiveProfile() {
    writeStoredProfileId(null);
    set({ activeProfileId: null, activeProfile: null });
  },
}));
