import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useProfileStore } from '../../app/profileStore';
import { routes } from '../../app/router';
import {
  GUEST_MODE_STORAGE_KEY,
  setGuestModeSelected,
  useCloudSyncStore,
} from '../../cloud';
import { clearAllDatabaseData, db, profilesRepo, progressRepo, sessionsRepo } from '../../db';

vi.mock('../../audio', async () => {
  const actual = await vi.importActual<typeof import('../../audio')>('../../audio');
  return {
    ...actual,
    player: {
      ...actual.player,
      unlock: vi.fn().mockResolvedValue(true),
      play: vi.fn().mockResolvedValue({ ok: true, source: 'tts', rate: 0.85 }),
      stop: vi.fn(),
    },
  };
});

describe('S00 -> S01 -> S02 integration with Dexie', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    useCloudSyncStore.setState({
      configured: false,
      initialized: true,
      user: null,
      status: 'disabled',
      hasPendingChanges: false,
      lastSyncedAt: null,
      error: null,
      pendingSwitch: null,
    });
    useProfileStore.setState({
      profiles: [],
      activeProfileId: null,
      activeProfile: null,
      loading: false,
      hydrated: false,
    });
    await clearAllDatabaseData(db);
  });

  afterEach(() => {
    cleanup();
  });

  it('creates a profile in S00, navigates to S01 with 24 islands, and opens S02 with back button', async () => {
    const memoryRouter = createMemoryRouter(routes, { initialEntries: ['/'] });
    render(<RouterProvider router={memoryRouter} />);

    // Empty state on S00
    expect(
      await screen.findByRole('heading', { name: /Choose your explorer!/i }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tạo hồ sơ' }));

    // Create form on S00
    expect(screen.getByRole('heading', { name: /Make your explorer/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Rùa con thám hiểm' }));
    fireEvent.change(screen.getByLabelText('Tên của bé'), { target: { value: 'Bé Na' } });
    fireEvent.click(screen.getByRole('button', { name: 'Tạo hồ sơ' }));

    // Navigates to S01 with all 24 islands
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Bản đồ phiêu lưu' })).toBeInTheDocument();
    });
    expect(screen.getByText('Bé Na')).toBeInTheDocument();

    const islandButtons = screen
      .getByLabelText('Danh sách 24 đảo chủ đề')
      .querySelectorAll('button');
    expect(islandButtons).toHaveLength(24);
    expect(screen.getAllByTestId('island-connector')).toHaveLength(23);
    expect(screen.getByRole('button', { name: /Greetings & me/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Little words/i })).toBeEnabled();

    // Click island t01 -> S02
    fireEvent.click(screen.getByRole('button', { name: /Greetings & me/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Greetings & me' })).toBeInTheDocument();
    });

    // S02: single header (no duplicated topic title), single centered label per station, no Done/Locked/Today visible text, back button present
    expect(screen.getAllByText('Greetings & me')).toHaveLength(1);
    expect(screen.getByRole('button', { name: /Quay lại từ Greetings & me/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Flashcards/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Listen & pick/i })).toBeEnabled();
    expect(screen.queryByText(/^Done$/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/^Locked$/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/^Today$/i)).not.toBeInTheDocument();

    // Persisted in Dexie
    const savedProfiles = await profilesRepo.list();
    expect(savedProfiles).toHaveLength(1);
    expect(savedProfiles[0].name).toBe('Bé Na');
    expect(savedProfiles[0].avatar).toBe('/img/mascot/turtle_hat.png');

    // Back button returns to S01
    fireEvent.click(screen.getByRole('button', { name: /Quay lại từ Greetings & me/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Bản đồ phiêu lưu' })).toBeInTheDocument();
    });
  });

  it('displays real Dexie stars, due review count, and completed stations on S01 and S02', async () => {
    const profile = await profilesRepo.create({
      id: 'p_bin',
      name: 'Bin',
      avatar: '/img/ui/avatar_kid.png',
    });
    await sessionsRepo.create({
      id: 'sess_t01_fc',
      profileId: profile.id,
      type: 'flashcard',
      topicId: 't01',
      startedAt: '2026-12-04T08:00:00Z',
      endedAt: '2026-12-04T08:10:00Z',
      stars: 5,
      items: [],
    });
    await progressRepo.upsert({
      profileId: profile.id,
      wordId: 'hello',
      box: 1,
      due: '2020-01-01',
      seen: 1,
      correct: 1,
      wrong: 0,
      lastLevel: 'L1',
      letterErrors: {},
    });

    const memoryRouter = createMemoryRouter(routes, { initialEntries: ['/map'] });
    render(<RouterProvider router={memoryRouter} />);

    await waitFor(() => {
      expect(screen.getByText('5')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Ôn tập \(1\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Greetings & me.*review-badge/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Numbers 1–20.*current/i })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: /Greetings & me/i }));
    await waitFor(() => {
      expect(screen.getByText('1/6 trạm')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Flashcards — Đã xong/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Listen & pick — Bài hôm nay/i })).toBeEnabled();
  });

  it('shows Google login gate before S00 when configured & signed out, remembers guest in sessionStorage, and handles offline', async () => {
    useCloudSyncStore.setState({
      configured: true,
      initialized: true,
      user: null,
      status: 'signed-out',
      hasPendingChanges: false,
      lastSyncedAt: null,
      error: null,
      pendingSwitch: null,
    });

    const r1 = createMemoryRouter(routes, { initialEntries: ['/'] });
    const { unmount: u1 } = render(<RouterProvider router={r1} />);

    expect(
      await screen.findByRole('heading', { name: /Đăng nhập để lưu tiến trình học của bé/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Đăng nhập bằng Google/i })).toBeEnabled();
    expect(
      screen.getByText(
        /Nếu không đăng nhập, tiến trình học chỉ lưu trên máy này và sẽ mất khi xoá dữ liệu trình duyệt hoặc đổi máy\./i,
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Vào chế độ khách' }));
    expect(window.sessionStorage.getItem(GUEST_MODE_STORAGE_KEY)).toBe('1');
    expect(
      await screen.findByRole('heading', { name: /Choose your explorer!/i }),
    ).toBeInTheDocument();
    u1();

    // Returning to / in the same session remembers guest choice without asking again
    const r2 = createMemoryRouter(routes, { initialEntries: ['/'] });
    const { unmount: u2 } = render(<RouterProvider router={r2} />);
    expect(
      await screen.findByRole('heading', { name: /Choose your explorer!/i }),
    ).toBeInTheDocument();
    u2();

    // New session when offline disables Google sign-in with clear message but allows Guest
    setGuestModeSelected(false);
    const originalOnLine = Object.getOwnPropertyDescriptor(window.navigator, 'onLine');
    Object.defineProperty(window.navigator, 'onLine', {
      configurable: true,
      get: () => false,
    });
    try {
      const r3 = createMemoryRouter(routes, { initialEntries: ['/'] });
      render(<RouterProvider router={r3} />);

      const googleBtn = await screen.findByRole('button', { name: /Đăng nhập bằng Google/i });
      expect(googleBtn).toBeDisabled();
      expect(screen.getByText('Cần mạng để đăng nhập')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Vào chế độ khách' }));
      expect(
        await screen.findByRole('heading', { name: /Choose your explorer!/i }),
      ).toBeInTheDocument();
    } finally {
      if (originalOnLine) {
        Object.defineProperty(window.navigator, 'onLine', originalOnLine);
      }
    }
  });

  it('bypasses login gate when already signed in with Google', async () => {
    useCloudSyncStore.setState({
      configured: true,
      initialized: true,
      user: {
        uid: 'u_1',
        email: 'parent@example.com',
        displayName: 'Mẹ Bin',
        photoURL: null,
      },
      status: 'idle',
      hasPendingChanges: false,
      lastSyncedAt: '2026-12-06T08:00:00.000Z',
      error: null,
      pendingSwitch: null,
    });

    const router = createMemoryRouter(routes, { initialEntries: ['/'] });
    render(<RouterProvider router={router} />);
    expect(
      await screen.findByRole('heading', { name: /Choose your explorer!/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Vào chế độ khách' })).not.toBeInTheDocument();
  });
});
